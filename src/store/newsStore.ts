import { create } from 'zustand';
import type { NewsEvent } from '@/types/agents';

interface NewsStore {
  events: NewsEvent[];
  addEvent: (event: NewsEvent) => void;
  setEvents: (events: NewsEvent[]) => void;
}

export const useNewsStore = create<NewsStore>((set) => ({
  events: [],
  addEvent: (event) =>
    set((state) => ({
      events: [event, ...state.events].slice(0, 100),
    })),
  setEvents: (events) => set({ events }),
}));
