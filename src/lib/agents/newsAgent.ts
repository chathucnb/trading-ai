import { BaseAgent } from './baseAgent';
import { fetchForexNews, fetchCryptoNews, type FinnhubArticle } from '@/lib/market/data/finnhubNewsClient';
import { CacheKeys } from '@/lib/forex/cache/redisClient';
import type { NewsEvent } from '@/types/agents';

export class NewsAgent extends BaseAgent {
  private pollTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    super('NewsAgent', 'claude-haiku-4-5-20251001');
  }

  async start(): Promise<void> {
    this.isRunning = true;
    this.setStatus('running');
    this.startDailyReset();
    this.log('info', 'Started — polling every 60s');
    this.pollLoop();
  }

  async stop(): Promise<void> {
    this.isRunning = false;
    if (this.pollTimer) {
      clearTimeout(this.pollTimer);
      this.pollTimer = null;
    }
    this.stopDailyReset();
    this.setStatus('stopped');
    this.log('info', 'Stopped');
  }

  private async pollLoop(): Promise<void> {
    if (!this.isRunning) return;

    try {
      this.setStatus('analyzing');
      const [forexNews, cryptoNews] = await Promise.all([
        fetchForexNews().catch(() => []),
        fetchCryptoNews().catch(() => []),
      ]);

      const allArticles = [...forexNews, ...cryptoNews];
      let newCount = 0;

      for (const article of allArticles.slice(0, 20)) {
        const articleId = String(article.id || article.headline);
        const seen = await this.redis.sismember(CacheKeys.newsSeenSet(), articleId);
        if (seen) continue;

        await this.redis.sadd(CacheKeys.newsSeenSet(), articleId);
        await this.redis.expire(CacheKeys.newsSeenSet(), 86400);

        try {
          const event = await this.analyzeArticle(article);
          if (event) {
            this.publisher.publish(
              CacheKeys.newsChannel(),
              JSON.stringify({ type: 'NEWS_EVENT', data: event })
            );

            for (const sym of event.symbols) {
              await this.redis.lpush(CacheKeys.recentNews(sym), JSON.stringify(event));
              await this.redis.ltrim(CacheKeys.recentNews(sym), 0, 49);
              await this.redis.expire(CacheKeys.recentNews(sym), 7200);
            }

            this.publishReasoning({
              symbol: event.symbols[0] || 'MARKET',
              action: `News: ${event.sentiment} (impact ${event.impactScore}/10)`,
              reasoning: event.aiAnalysis,
              confidence: event.impactScore * 10,
            });

            newCount++;
            this.signalsToday++;
          }
        } catch (err) {
          this.log('error', `Failed to analyze article: ${(err as Error).message}`);
        }
      }

      if (newCount > 0) this.log('info', `Processed ${newCount} new articles`);
      this.setStatus('running');
    } catch (err) {
      this.log('error', `Poll failed: ${(err as Error).message}`);
      this.setStatus('error');
    }

    if (this.isRunning) {
      this.pollTimer = setTimeout(() => this.pollLoop(), 60_000);
    }
  }

  private async analyzeArticle(article: FinnhubArticle): Promise<NewsEvent | null> {
    const systemPrompt = `You are a financial news analyst. Analyze the given news article for forex and crypto market impact.
Respond in JSON format:
{
  "symbols": ["EUR/USD", "BTC/USD"],
  "sentiment": "BULLISH" | "BEARISH" | "NEUTRAL",
  "impactScore": 1-10,
  "analysis": "Brief analysis of market impact"
}
Only include symbols that are directly affected. Use standard forex (EUR/USD) and crypto (BTC/USD) pair formats.`;

    const userMsg = `Headline: ${article.headline}\nSummary: ${article.summary}\nSource: ${article.source}\nCategory: ${article.category}`;

    const response = await this.callClaude(systemPrompt, userMsg, { maxTokens: 512 });

    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return null;
      const parsed = JSON.parse(jsonMatch[0]);

      return {
        id: String(article.id || Date.now()),
        title: article.headline,
        summary: article.summary,
        source: article.source,
        url: article.url,
        publishedAt: article.datetime * 1000,
        symbols: parsed.symbols || [],
        sentiment: parsed.sentiment || 'NEUTRAL',
        impactScore: parsed.impactScore || 1,
        aiAnalysis: parsed.analysis || '',
        category: article.category,
      };
    } catch {
      return null;
    }
  }
}
