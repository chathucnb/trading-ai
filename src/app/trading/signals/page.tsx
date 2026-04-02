'use client';

import { useAgentStore } from '@/store/agentStore';
import { VerifiedSignalCard } from '@/components/agents/VerifiedSignalCard';

export default function SignalsPage() {
  const signals = useAgentStore((s) => s.verifiedSignals);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Verified Signals</h1>
        <p className="text-sm text-gray-400">Cross-verified trading signals from multiple AI agents.</p>
      </div>

      {signals.length === 0 ? (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-12 text-center">
          <p className="text-gray-500 mb-2">No verified signals yet.</p>
          <p className="text-xs text-gray-600">
            Signals appear when the Cross-Verification Agent confirms corroboration between news and chart analysis.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {signals.map((s) => (
            <VerifiedSignalCard key={s.id} signal={s} />
          ))}
        </div>
      )}
    </div>
  );
}
