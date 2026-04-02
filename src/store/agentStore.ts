import { create } from 'zustand';
import type { AgentReasoning, AgentInfo, VerifiedSignal, AgentStatus } from '@/types/agents';

interface AgentStore {
  reasoning: AgentReasoning[];
  agentStatuses: Record<string, AgentInfo>;
  verifiedSignals: VerifiedSignal[];
  addReasoning: (r: AgentReasoning) => void;
  updateAgentStatus: (name: string, status: AgentStatus) => void;
  addVerifiedSignal: (s: VerifiedSignal) => void;
  setVerifiedSignals: (signals: VerifiedSignal[]) => void;
}

export const useAgentStore = create<AgentStore>((set) => ({
  reasoning: [],
  agentStatuses: {},
  verifiedSignals: [],

  addReasoning: (r) =>
    set((state) => ({
      reasoning: [r, ...state.reasoning].slice(0, 200),
    })),

  updateAgentStatus: (name, status) =>
    set((state) => ({
      agentStatuses: {
        ...state.agentStatuses,
        [name]: {
          ...(state.agentStatuses[name] ?? { name, lastActivity: 0, signalsToday: 0 }),
          name,
          status,
          lastActivity: Date.now(),
        },
      },
    })),

  addVerifiedSignal: (s) =>
    set((state) => ({
      verifiedSignals: [s, ...state.verifiedSignals].slice(0, 50),
    })),

  setVerifiedSignals: (signals) => set({ verifiedSignals: signals }),
}));
