'use client';

import { useNewsStore } from '@/store/newsStore';
import { NewsImpactBadge } from './NewsImpactBadge';

export function NewsFeed() {
  const events = useNewsStore((s) => s.events);

  if (events.length === 0) {
    return (
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 text-center text-gray-500">
        No news events yet. The News Agent will populate this feed.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <div key={event.id} className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3 className="text-sm font-medium text-white leading-tight">{event.title}</h3>
            <NewsImpactBadge sentiment={event.sentiment} impact={event.impactScore} />
          </div>
          <p className="text-xs text-gray-400 mb-2 line-clamp-2">{event.aiAnalysis || event.summary}</p>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>{event.source}</span>
            <span>{new Date(event.publishedAt).toLocaleTimeString()}</span>
            {event.symbols.length > 0 && (
              <div className="flex gap-1">
                {event.symbols.map((s) => (
                  <span key={s} className="px-1.5 py-0.5 bg-gray-800 rounded text-gray-400">{s}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
