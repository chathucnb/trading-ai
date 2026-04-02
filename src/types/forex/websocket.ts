import { z } from 'zod/v4';
import type { NewsEvent, AgentReasoning, VerifiedSignal, AgentStatus } from '../agents';

// ── Client → Server ───────────────────────────────────────────────────
export const ClientMessageSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('SUBSCRIBE'), pairs: z.array(z.string()) }),
  z.object({ type: z.literal('UNSUBSCRIBE'), pairs: z.array(z.string()) }),
  z.object({ type: z.literal('PONG') }),
]);
export type ClientMessage = z.infer<typeof ClientMessageSchema>;

// ── Server → Client ───────────────────────────────────────────────────
export interface ConnectedMessage {
  type: 'CONNECTED';
  pairs: string[];
  timestamp: number;
}

export interface PriceMessage {
  type: 'PRICE_UPDATE';
  symbol: string;
  bid: number;
  ask: number;
  timestamp: number;
}

export interface CandleMessage {
  type: 'CANDLE';
  symbol: string;
  timeframe: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: number;
}

export interface SignalMessage {
  type: 'SIGNAL';
  symbol: string;
  direction: 'BUY' | 'SELL';
  confidence: number;
  entry: number;
  stopLoss: number;
  takeProfit: number;
  reasoning: string;
  timestamp: number;
}

export interface PingMessage {
  type: 'PING';
  timestamp: number;
}

export interface NewsEventMessage {
  type: 'NEWS_EVENT';
  data: NewsEvent;
}

export interface AgentReasoningMessage {
  type: 'AGENT_REASONING';
  data: AgentReasoning;
}

export interface VerifiedSignalMessage {
  type: 'VERIFIED_SIGNAL';
  data: VerifiedSignal;
}

export interface AgentStatusMessage {
  type: 'AGENT_STATUS';
  agentName: string;
  status: AgentStatus;
}

export type ServerMessage =
  | ConnectedMessage
  | PriceMessage
  | CandleMessage
  | SignalMessage
  | PingMessage
  | NewsEventMessage
  | AgentReasoningMessage
  | VerifiedSignalMessage
  | AgentStatusMessage;

// ── Candle shape ──────────────────────────────────────────────────────
export interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: number;
}
