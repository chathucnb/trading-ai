'use client';

import { PricingCard } from '@/components/payments/PricingCard';

const TIERS = [
  {
    name: 'Free',
    price: 'Free',
    features: [
      'Live forex & crypto prices',
      'Basic charts',
      '3 signals per day',
    ],
  },
  {
    name: 'Pro',
    price: '$29',
    highlighted: true,
    features: [
      'Everything in Free',
      'Unlimited signals',
      'AI agent reasoning feed',
      'Real-time news analysis',
      'Email alerts',
    ],
  },
  {
    name: 'Premium',
    price: '$79',
    features: [
      'Everything in Pro',
      'Verified cross-agent signals',
      'Priority analysis',
      'API access',
      'Custom alerts',
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-white mb-1">Choose Your Plan</h1>
        <p className="text-sm text-gray-400">Unlock the full power of AI-driven trading analysis.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        {TIERS.map((tier) => (
          <PricingCard
            key={tier.name}
            name={tier.name}
            price={tier.price}
            features={tier.features}
            highlighted={tier.highlighted}
            current={tier.name === 'Free'}
          />
        ))}
      </div>
    </div>
  );
}
