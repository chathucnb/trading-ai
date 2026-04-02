'use client';

import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface Props {
  name: string;
  price: string;
  period?: string;
  features: string[];
  highlighted?: boolean;
  onSelect?: () => void;
  current?: boolean;
}

export function PricingCard({ name, price, period = '/mo', features, highlighted, onSelect, current }: Props) {
  return (
    <div className={cn(
      'bg-gray-900 rounded-xl border p-6 flex flex-col',
      highlighted ? 'border-blue-500 ring-1 ring-blue-500/20' : 'border-gray-800'
    )}>
      {highlighted && (
        <span className="text-xs font-medium text-blue-400 uppercase tracking-wide mb-2">Most Popular</span>
      )}
      <h3 className="text-lg font-bold text-white">{name}</h3>
      <div className="mt-2 mb-4">
        <span className="text-3xl font-bold text-white">{price}</span>
        {price !== 'Free' && <span className="text-gray-500 text-sm">{period}</span>}
      </div>

      <ul className="space-y-2 mb-6 flex-1">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm text-gray-300">
            <Check className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
            {f}
          </li>
        ))}
      </ul>

      <button
        onClick={onSelect}
        disabled={current}
        className={cn(
          'w-full py-2.5 rounded-lg font-medium text-sm transition-colors',
          current
            ? 'bg-gray-800 text-gray-500 cursor-default'
            : highlighted
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-800 text-white hover:bg-gray-700'
        )}
      >
        {current ? 'Current Plan' : 'Get Started'}
      </button>
    </div>
  );
}
