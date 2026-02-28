import { Layers } from 'lucide-react';
import { useLayerStore } from '../../../stores/layerStore';

const LAYER_OPTIONS = [
  { key: 'vessels' as const, label: 'Vessels' },
  { key: 'tracks' as const, label: 'Tracks' },
  { key: 'detections' as const, label: 'Detections' },
  { key: 'alerts' as const, label: 'Alerts' },
  { key: 'heatmap' as const, label: 'Heatmap' },
  { key: 'zones' as const, label: 'Zones' },
];

export function LayerToggle() {
  const store = useLayerStore();

  return (
    <div className="absolute top-4 right-4 z-30 glass rounded-lg p-3 w-48">
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/5">
        <Layers className="w-4 h-4 text-accent-cyan" />
        <span className="text-xs font-semibold uppercase tracking-wider">Layers</span>
      </div>
      {LAYER_OPTIONS.map((opt) => (
        <label
          key={opt.key}
          className="flex items-center gap-2 py-1 cursor-pointer hover:bg-white/5 rounded px-1"
        >
          <input
            type="checkbox"
            checked={store[opt.key]}
            onChange={() => store.toggle(opt.key)}
            className="rounded border-zinc-600 bg-transparent text-accent-cyan focus:ring-accent-cyan/20"
          />
          <span className="text-xs text-zinc-300">{opt.label}</span>
        </label>
      ))}
    </div>
  );
}
