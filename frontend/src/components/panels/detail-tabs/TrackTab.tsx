import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useVesselStore } from '../../../stores/vesselStore';
import type { Vessel } from '../../../types';

export function TrackTab({ vessel: _vessel }: { vessel: Vessel }) {
  const trackPositions = useVesselStore((s) => s.trackPositions);

  if (trackPositions.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-zinc-500 text-xs">
        No track data available
      </div>
    );
  }

  const chartData = trackPositions.map((p) => ({
    time: new Date(p.ts).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    sog: p.sog ?? 0,
    cog: p.cog ?? 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
          Speed over Ground (kn)
        </h3>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10, fill: '#52525b' }}
                axisLine={{ stroke: '#1e1e2e' }}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#52525b' }}
                axisLine={{ stroke: '#1e1e2e' }}
              />
              <Tooltip
                contentStyle={{
                  background: '#111118',
                  border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: 8,
                  fontSize: 11,
                }}
              />
              <Line
                type="monotone"
                dataKey="sog"
                stroke="#06b6d4"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
          Track Points
        </h3>
        <p className="text-xs text-zinc-500">
          {trackPositions.length} positions recorded
        </p>
      </div>
    </div>
  );
}
