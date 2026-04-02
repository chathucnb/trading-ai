import { create } from 'zustand';
import type { SubscriptionTier } from '@/lib/payments/stripeClient';

interface UserStore {
  email: string;
  tier: SubscriptionTier;
  setEmail: (email: string) => void;
  setTier: (tier: SubscriptionTier) => void;
}

export const useUserStore = create<UserStore>((set) => ({
  email: '',
  tier: 'free',
  setEmail: (email) => set({ email }),
  setTier: (tier) => set({ tier }),
}));
