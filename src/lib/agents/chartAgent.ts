import { BaseAgent } from './baseAgent';
import { CacheKeys } from '@/lib/forex/cache/redisClient';
import { ALL_PAIRS } from '@/types/market';
import type { ChartAnalysis, AgentSignal } from '@/types/agents';

export class ChartAgent extends BaseAgent {
  private analysisTimer: ReturnType<typeof setTimeout> | null = null;
  private pairIndex = 0;

  constructor() {
    super('ChartAgent', 'claude-haiku-4-5-20251001');
  }

  async start(): Promise<void> {
    this.isRunning = true;
    this.setStatus('running');
    this.startDailyReset();
    this.log('info', 'Started — analyzing pairs in rotation');
    this.analyzeLoop();
  }

  async stop(): Promise<void> {
    this.isRunning = false;
    if (this.analysisTimer) {
      clearTimeout(this.analysisTimer);
      this.analysisTimer = null;
    }
    this.stopDailyReset();
    this.setStatus('stopped');
    this.log('info', 'Stopped');
  }

  private async analyzeLoop(): Promise<void> {
    if (!this.isRunning) return;

    try {
      const pair = ALL_PAIRS[this.pairIndex % ALL_PAIRS.length];
      this.pairIndex++;

      this.setStatus('analyzing');

      // Get cached candles
      const rawCandles = await this.redis.lrange(CacheKeys.candles(pair.symbol, '1h'), 0, 49);
      if (rawCandles.length < 10) {
        this.setStatus('running');
        this.scheduleNext(5_000);
        return;
      }

      const candles = rawCandles.map((c) => JSON.parse(c));
      const analysis = await this.analyzeChart(pair.symbol, candles);

      if (analysis) {
        this.publisher.publish(
          CacheKeys.chartAnalysisChannel(),
          JSON.stringify({ type: 'CHART_ANALYSIS', data: analysis })
        );

        await this.redis.lpush(CacheKeys.recentChartAnalysis(pair.symbol), JSON.stringify(analysis));
        await this.redis.ltrim(CacheKeys.recentChartAnalysis(pair.symbol), 0, 19);
        await this.redis.expire(CacheKeys.recentChartAnalysis(pair.symbol), 7200);

        this.publishReasoning({
          symbol: pair.symbol,
          action: `Chart: ${analysis.trend} — ${analysis.patterns.join(', ') || 'no pattern'}`,
          reasoning: analysis.analysis,
          confidence: analysis.signal?.confidence ?? 50,
        });

        if (analysis.signal) this.signalsToday++;
      }

      this.setStatus('running');
    } catch (err) {
      this.log('error', `Analysis failed: ${(err as Error).message}`);
      this.setStatus('error');
    }

    this.scheduleNext(30_000);
  }

  private scheduleNext(ms: number): void {
    if (this.isRunning) {
      this.analysisTimer = setTimeout(() => this.analyzeLoop(), ms);
    }
  }

  private async analyzeChart(
    symbol: string,
    candles: Array<{ open: number; high: number; low: number; close: number; volume: number; timestamp: number }>
  ): Promise<ChartAnalysis | null> {
    const candleStr = candles
      .slice(0, 30)
      .map((c, i) => `${i}: O=${c.open} H=${c.high} L=${c.low} C=${c.close} V=${c.volume}`)
      .join('\n');

    const systemPrompt = `You are a technical chart analyst. Analyze the candlestick data and identify patterns.
Respond in JSON:
{
  "patterns": ["pattern1", "pattern2"],
  "trend": "uptrend" | "downtrend" | "sideways",
  "analysis": "Detailed analysis",
  "signal": null | {
    "direction": "BUY" | "SELL",
    "confidence": 0-100,
    "entry": price,
    "stopLoss": price,
    "takeProfit": price,
    "reasoning": "why"
  }
}
Only provide a signal if confidence >= 60. Use the actual price levels from the data.`;

    const userMsg = `Symbol: ${symbol}\nTimeframe: 1H\nLast ${candles.length} candles (newest first):\n${candleStr}`;

    const response = await this.callClaude(systemPrompt, userMsg, { maxTokens: 1024 });

    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return null;
      const parsed = JSON.parse(jsonMatch[0]);

      let signal: AgentSignal | null = null;
      if (parsed.signal && parsed.signal.confidence >= 60) {
        signal = {
          symbol,
          direction: parsed.signal.direction,
          confidence: parsed.signal.confidence,
          entry: parsed.signal.entry,
          stopLoss: parsed.signal.stopLoss,
          takeProfit: parsed.signal.takeProfit,
          reasoning: parsed.signal.reasoning,
          timestamp: Date.now(),
        };
      }

      return {
        id: `chart-${symbol}-${Date.now()}`,
        symbol,
        timeframe: '1h',
        patterns: parsed.patterns || [],
        trend: parsed.trend || 'sideways',
        signal,
        analysis: parsed.analysis || '',
        timestamp: Date.now(),
      };
    } catch {
      return null;
    }
  }
}
