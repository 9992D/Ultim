import { AlertTriangle, Radio, Satellite, Globe } from 'lucide-react';
import type { FeedEvent } from '../../types';

const TYPE_CONFIG = {
  ais: { icon: Radio, color: 'text-vessel-green' },
  alert: { icon: AlertTriangle, color: 'text-alert-yellow' },
  detection: { icon: Satellite, color: 'text-detection-blue' },
  osint: { icon: Globe, color: 'text-accent-cyan' },
} as const;

function timeAgo(ts: string): string {
  const seconds = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export function FeedItem({ event }: { event: FeedEvent }) {
  const config = TYPE_CONFIG[event.type];
  const Icon = config.icon;

  return (
    <div className="p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors group">
      <div className="flex items-start gap-2">
        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${config.color}`} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-zinc-200 truncate">
            {event.title}
          </p>
          {event.description && (
            <p className="text-xs text-zinc-500 truncate mt-0.5">
              {event.description}
            </p>
          )}
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] text-zinc-600 font-mono">
              {timeAgo(event.ts)}
            </span>
            {event.vessel_mmsi && (
              <span className="text-[10px] text-zinc-600 font-mono">
                {event.vessel_mmsi}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
