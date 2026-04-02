'use client';

import { NewsFeed } from '@/components/news/NewsFeed';

export default function NewsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Market News</h1>
        <p className="text-sm text-gray-400">AI-analyzed financial news with sentiment and impact scoring.</p>
      </div>

      <NewsFeed />
    </div>
  );
}
