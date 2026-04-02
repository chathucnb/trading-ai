import { cn } from '@/lib/utils';
import type { Sentiment } from '@/types/agents';

interface Props {
  sentiment: Sentiment;
  impact: number;
}

export function NewsImpactBadge({ sentiment, impact }: Props) {
  const sentimentColors = {
    BULLISH: 'bg-green-500/10 text-green-400 border-green-500/30',
    BEARISH: 'bg-red-500/10 text-red-400 border-red-500/30',
    NEUTRAL: 'bg-gray-500/10 text-gray-400 border-gray-500/30',
  };

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <span className={cn('px-2 py-0.5 rounded-full text-xs border', sentimentColors[sentiment])}>
        {sentiment}
      </span>
      <span className={cn(
        'px-1.5 py-0.5 rounded text-xs font-mono',
        impact >= 8 ? 'bg-red-500/20 text-red-400' :
        impact >= 5 ? 'bg-yellow-500/20 text-yellow-400' :
        'bg-gray-500/20 text-gray-400'
      )}>
        {impact}/10
      </span>
    </div>
  );
}
