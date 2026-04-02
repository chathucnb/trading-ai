import type { SubscriptionTier } from './stripeClient';

type Feature =
  | 'live_prices'
  | 'basic_charts'
  | 'signals'
  | 'agent_reasoning'
  | 'news_feed'
  | 'verified_signals'
  | 'priority_analysis'
  | 'api_access';

const TIER_FEATURES: Record<SubscriptionTier, Set<Feature>> = {
  free: new Set(['live_prices', 'basic_charts']),
  pro: new Set(['live_prices', 'basic_charts', 'signals', 'agent_reasoning', 'news_feed']),
  premium: new Set([
    'live_prices', 'basic_charts', 'signals', 'agent_reasoning',
    'news_feed', 'verified_signals', 'priority_analysis', 'api_access',
  ]),
};

export function canAccess(tier: SubscriptionTier, feature: Feature): boolean {
  return TIER_FEATURES[tier]?.has(feature) ?? false;
}

export function getMaxSignalsPerDay(tier: SubscriptionTier): number {
  if (tier === 'premium') return Infinity;
  if (tier === 'pro') return Infinity;
  return 3;
}

export function getTierLabel(tier: SubscriptionTier): string {
  return tier.charAt(0).toUpperCase() + tier.slice(1);
}
