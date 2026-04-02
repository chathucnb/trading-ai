export type AgentStatus = 'idle' | 'running' | 'analyzing' | 'error' | 'stopped';

export type SignalDirection = 'BUY' | 'SELL' | 'NEUTRAL';
export type Sentiment = 'BULLISH' | 'BEARISH' | 'NEUTRAL';
export type SignalStatus = 'active' | 'expired' | 'hit_tp' | 'hit_sl';

export interface AgentReasoning {
  agentName: string;
  symbol: string;
  action: string;
  reasoning: string;
  confidence: number;
  timestamp: number;
}

export interface AgentSignal {
  symbol: string;
  direction: SignalDirection;
  confidence: number;
  entry: number;
  stopLoss: number;
  takeProfit: number;
  reasoning: string;
  timestamp: number;
}

export interface AgentInfo {
  name: string;
  status: AgentStatus;
  lastActivity: number;
  signalsToday: number;
}

export interface NewsEvent {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: number;
  symbols: string[];
  sentiment: Sentiment;
  impactScore: number;
  aiAnalysis: string;
  category: string;
}

export interface ChartAnalysis {
  id: string;
  symbol: string;
  timeframe: string;
  patterns: string[];
  trend: 'uptrend' | 'downtrend' | 'sideways';
  signal: AgentSignal | null;
  analysis: string;
  timestamp: number;
}

export interface VerifiedSignal {
  id: string;
  symbol: string;
  direction: SignalDirection;
  confidence: number;
  entry: number;
  stopLoss: number;
  takeProfit: number;
  sources: {
    news: NewsEvent[];
    chart: ChartAnalysis | null;
  };
  combinedReasoning: string;
  status: SignalStatus;
  createdAt: number;
  expiresAt: number;
}
