import { useState, useMemo } from 'react';
import { Rss, ChevronLeft, ChevronRight } from 'lucide-react';
import { FeedItem } from './FeedItem';
import { useVesselStore } from '../../stores/vesselStore';
import type { FeedEvent } from '../../types';

export function FeedPanel() {
  const [collapsed, setCollapsed] = useState(false);
  const vessels = useVesselStore((s) => s.vesselList);

  const feedEvents = useMemo<FeedEvent[]>(() => {
    const events: FeedEvent[] = [];

    // Generate events from vessel statuses
    for (const v of vessels) {
      if (v.status === 'dark_suspect') {
        events.push({
          id: `dark-${v.mmsi}`,
          type: 'alert',
          title: `Dark vessel: ${v.name ?? v.mmsi}`,
          description: `AIS gap detected — flag ${v.flag ?? '??'}`,
          ts: v.last_seen ?? new Date().toISOString(),
          vessel_mmsi: v.mmsi,
          lat: v.lat,
          lon: v.lon,
          severity: 'high',
        });
      } else if (v.status === 'spoofing') {
        events.push({
          id: `spoof-${v.mmsi}`,
          type: 'alert',
          title: `AIS spoofing: ${v.name ?? v.mmsi}`,
          description: `Position mismatch detected — flag ${v.flag ?? '??'}`,
          ts: v.last_seen ?? new Date().toISOString(),
          vessel_mmsi: v.mmsi,
          lat: v.lat,
          lon: v.lon,
          severity: 'medium',
        });
      }
    }

    // Add some recent normal vessel events
    const recentNormal = vessels
      .filter((v) => v.status === 'normal')
      .slice(0, 4);
    for (const v of recentNormal) {
      events.push({
        id: `ais-${v.mmsi}`,
        type: 'ais',
        title: `${v.name ?? 'Unknown'} position update`,
        description: `${v.type_label ?? 'Vessel'} · ${v.sog?.toFixed(1) ?? '?'} kn · ${v.flag ?? '??'}`,
        ts: v.last_seen ?? new Date().toISOString(),
        vessel_mmsi: v.mmsi,
        lat: v.lat,
        lon: v.lon,
      });
    }

    // Sort by severity: alerts first, then by time
    events.sort((a, b) => {
      if (a.severity && !b.severity) return -1;
      if (!a.severity && b.severity) return 1;
      return new Date(b.ts).getTime() - new Date(a.ts).getTime();
    });

    return events;
  }, [vessels]);

  return (
    <div
      className={`absolute left-0 top-0 bottom-14 z-40 transition-all duration-300 ${
        collapsed ? 'w-10' : 'w-80'
      }`}
    >
      {collapsed ? (
        <button
          onClick={() => setCollapsed(false)}
          className="h-full w-10 glass flex items-center justify-center hover:bg-white/5"
        >
          <ChevronRight className="w-4 h-4 text-zinc-400" />
        </button>
      ) : (
        <div className="h-full glass flex flex-col">
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Rss className="w-4 h-4 text-accent-cyan" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Feed
              </span>
              <span className="text-[10px] text-zinc-600 font-mono">
                {vessels.length} vessels
              </span>
            </div>
            <button
              onClick={() => setCollapsed(true)}
              className="p-1 rounded hover:bg-white/5"
            >
              <ChevronLeft className="w-4 h-4 text-zinc-400" />
            </button>
          </div>

          {/* Status summary */}
          <div className="flex gap-3 px-3 py-2 border-b border-white/5">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-vessel-green" />
              <span className="text-[10px] text-zinc-500">
                {vessels.filter((v) => v.status === 'normal').length}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-vessel-red animate-pulse-glow" />
              <span className="text-[10px] text-zinc-500">
                {vessels.filter((v) => v.status === 'dark_suspect').length}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-vessel-orange" />
              <span className="text-[10px] text-zinc-500">
                {vessels.filter((v) => v.status === 'spoofing').length}
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {feedEvents.map((evt) => (
              <FeedItem key={evt.id} event={evt} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
