'use client';

import { useUserStore } from '@/store/userStore';
import { CreditCard, User } from 'lucide-react';

export default function AccountPage() {
  const { email, tier } = useUserStore();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-white">Account</h1>

      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
        <div className="flex items-center gap-3 mb-4">
          <User className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-medium text-white">Profile</h2>
        </div>
        <div className="text-sm">
          <p className="text-gray-400">Email: <span className="text-white">{email || 'Not set'}</span></p>
        </div>
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
        <div className="flex items-center gap-3 mb-4">
          <CreditCard className="w-5 h-5 text-green-400" />
          <h2 className="text-lg font-medium text-white">Subscription</h2>
        </div>
        <div className="text-sm">
          <p className="text-gray-400">
            Current plan: <span className="text-white font-medium capitalize">{tier}</span>
          </p>
        </div>
        <a
          href="/trading/pricing"
          className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
        >
          Upgrade Plan
        </a>
      </div>
    </div>
  );
}
