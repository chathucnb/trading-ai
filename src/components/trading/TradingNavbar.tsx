'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { BarChart3, Bot, Newspaper, Signal, CreditCard } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/trading/dashboard', label: 'Dashboard', icon: BarChart3 },
  { href: '/trading/agents', label: 'AI Agents', icon: Bot },
  { href: '/trading/news', label: 'News', icon: Newspaper },
  { href: '/trading/signals', label: 'Signals', icon: Signal },
  { href: '/trading/pricing', label: 'Pricing', icon: CreditCard },
];

export function TradingNavbar() {
  const pathname = usePathname();

  return (
    <nav className="bg-gray-900 border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <Link href="/trading/dashboard" className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-blue-400" />
            <span className="text-lg font-bold text-white">TradingAI</span>
          </Link>

          <div className="flex items-center gap-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-colors',
                  pathname === href
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
