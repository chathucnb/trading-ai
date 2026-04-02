import { BaseAgent } from './baseAgent';
import { CacheKeys } from '@/lib/forex/cache/redisClient';
import { ALL_PAIRS } from '@/types/market';
import type { VerifiedSignal, NewsEvent, ChartAnalysis } from '@/types/agents';
import Redis from 'ioredis';

export class CrossVerifyAgent extends BaseAgent {
  private subscriber: Redis | null = null;
  private checkTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    super('CrossVerifyAgent', 'claude-sonnet-4-6-20250514');
  }

  async start(): Promise<void> {
    this.isRunning = true;
    this.setStatus('running');
    this.startDailyReset();
    this.log('info', 'Started — monitoring for cross-verification opportunities');

    // Subscribe to news and chart channels
    const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';
    this.subscriber = new Redis(REDIS_URL, { lazyConnect: true });
    await this.subscriber.connect();

    this.subscriber.subscribe(CacheKeys.newsChannel(), CacheKeys.chartAnalysisChannel());
    this.subscriber.on('message', (_channel, message) => {
      this.handleEvent(message).catch((err) => {
        this.log('error', `Event handling failed: ${(err as Error).message}`);
      });
    });

    // Periodic check for verification opportunities
    this.scheduleCheck();
  }

  async stop(): Promise<void> {
    this.isRunning = false;
    if (this.subscriber) {
      this.subscriber.disconnect();
      this.subscriber = null;
    }
    if (this.checkTimer) {
      clearTimeout(this.checkTimer);
      this.checkTimer = null;
    }
    this.stopDailyReset();
    this.setStatus('stopped');
    this.log('info', 'Stopped');
  }

  private scheduleCheck(): void {
    if (!this.isRunning) return;
    this.checkTimer = setTimeout(() => this.checkAllPairs(), 120_000);
  }

  private async handleEvent(rawMessage: string): Promise<void> {
    try {
      const msg = JSON.parse(rawMessage);
      if (msg.type === 'NEWS_EVENT' && msg.data) {
        const news = msg.data as NewsEvent;
        for (const sym of news.symbols) {
          await this.tryVerify(sym);
        }
      } else if (msg.type === 'CHART_ANALYSIS' && msg.data) {
        const chart = msg.data as ChartAnalysis;
        if (chart.signal) {
          await this.tryVerify(chart.symbol);
        }
      }
    } catch {
      // ignore
    }
  }

  private async checkAllPairs(): Promise<void> {
    if (!this.isRunning) return;

    for (const pair of ALL_PAIRS) {
      if (!this.isRunning) break;
      await this.tryVerify(pair.symbol);
    }

    this.scheduleCheck();
  }

  private async tryVerify(symbol: string): Promise<void> {
    try {
      // Get recent news for symbol
      const rawNews = await this.redis.lrange(CacheKeys.recentNews(symbol), 0, 9);
      const newsEvents: NewsEvent[] = rawNews.map((n) => JSON.parse(n));

      // Get recent chart analysis for symbol
      const rawChart = await this.redis.lrange(CacheKeys.recentChartAnalysis(symbol), 0, 4);
      const chartAnalyses: ChartAnalysis[] = rawChart.map((c) => JSON.parse(c));

      const latestChart = chartAnalyses.find((c) => c.signal) ?? null;
      const recentHighImpact = newsEvents.filter((n) => n.impactScore >= 5);

      // Need at least one source
      if (!latestChart?.signal && recentHighImpact.length === 0) return;

      // Both sources — full cross-verification
      if (latestChart?.signal && recentHighImpact.length > 0) {
        this.setStatus('analyzing');
        const verified = await this.crossVerify(symbol, recentHighImpact, latestChart);
        if (verified) await this.publishVerified(verified);
        this.setStatus('running');
        return;
      }

      // Chart-only — high confidence threshold
      if (latestChart?.signal && latestChart.signal.confidence >= 85) {
        const verified: VerifiedSignal = {
          id: `verified-${symbol}-${Date.now()}`,
          symbol,
          direction: latestChart.signal.direction,
          confidence: latestChart.signal.confidence * 0.85,
          entry: latestChart.signal.entry,
          stopLoss: latestChart.signal.stopLoss,
          takeProfit: latestChart.signal.takeProfit,
          sources: { news: [], chart: latestChart },
          combinedReasoning: `Chart-only signal: ${latestChart.analysis}`,
          status: 'active',
          createdAt: Date.now(),
          expiresAt: Date.now() + 4 * 3600_000,
        };
        await this.publishVerified(verified);
        return;
      }

      // News-only — high impact threshold
      const highestImpact = recentHighImpact.sort((a, b) => b.impactScore - a.impactScore)[0];
      if (highestImpact && highestImpact.impactScore >= 8) {
        const direction = highestImpact.sentiment === 'BULLISH' ? 'BUY' as const : highestImpact.sentiment === 'BEARISH' ? 'SELL' as const : null;
        if (!direction) return;

        const verified: VerifiedSignal = {
          id: `verified-${symbol}-${Date.now()}`,
          symbol,
          direction,
          confidence: highestImpact.impactScore * 8,
          entry: 0,
          stopLoss: 0,
          takeProfit: 0,
          sources: { news: [highestImpact], chart: null },
          combinedReasoning: `High-impact news: ${highestImpact.aiAnalysis}`,
          status: 'active',
          createdAt: Date.now(),
          expiresAt: Date.now() + 2 * 3600_000,
        };
        await this.publishVerified(verified);
      }
    } catch (err) {
      this.log('error', `Verification failed for ${symbol}: ${(err as Error).message}`);
    }
  }

  private async crossVerify(
    symbol: string,
    news: NewsEvent[],
    chart: ChartAnalysis
  ): Promise<VerifiedSignal | null> {
    const newsStr = news
      .map((n) => `- ${n.sentiment} (impact ${n.impactScore}): ${n.title} — ${n.aiAnalysis}`)
      .join('\n');

    const systemPrompt = `You cross-verify trading signals by combining news analysis and chart analysis.
Respond in JSON:
{
  "verified": true | false,
  "direction": "BUY" | "SELL",
  "confidence": 0-100,
  "entry": price,
  "stopLoss": price,
  "takeProfit": price,
  "reasoning": "Combined analysis"
}
Only verify if news and chart agree on direction. Set verified=false if they conflict.`;

    const userMsg = `Symbol: ${symbol}

NEWS SIGNALS:
${newsStr}

CHART SIGNAL:
Direction: ${chart.signal!.direction}
Confidence: ${chart.signal!.confidence}%
Entry: ${chart.signal!.entry}
Stop Loss: ${chart.signal!.stopLoss}
Take Profit: ${chart.signal!.takeProfit}
Analysis: ${chart.analysis}
Patterns: ${chart.patterns.join(', ')}`;

    const response = await this.callClaude(systemPrompt, userMsg, { maxTokens: 512 });

    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return null;
      const parsed = JSON.parse(jsonMatch[0]);

      if (!parsed.verified) return null;

      return {
        id: `verified-${symbol}-${Date.now()}`,
        symbol,
        direction: parsed.direction,
        confidence: parsed.confidence,
        entry: parsed.entry,
        stopLoss: parsed.stopLoss,
        takeProfit: parsed.takeProfit,
        sources: { news, chart },
        combinedReasoning: parsed.reasoning,
        status: 'active',
        createdAt: Date.now(),
        expiresAt: Date.now() + 4 * 3600_000,
      };
    } catch {
      return null;
    }
  }

  private async publishVerified(signal: VerifiedSignal): Promise<void> {
    this.publisher.publish(
      CacheKeys.verifiedSignalsChannel(),
      JSON.stringify({ type: 'VERIFIED_SIGNAL', data: signal })
    );

    this.publishReasoning({
      symbol: signal.symbol,
      action: `VERIFIED ${signal.direction} @ ${signal.confidence.toFixed(0)}%`,
      reasoning: signal.combinedReasoning,
      confidence: signal.confidence,
    });

    this.signalsToday++;
    this.log('info', `Verified signal: ${signal.symbol} ${signal.direction} (${signal.confidence.toFixed(0)}%)`);
  }
}
