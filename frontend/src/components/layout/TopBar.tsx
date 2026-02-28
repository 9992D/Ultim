import { Layers, Settings, HelpCircle, Radar } from 'lucide-react';
import { useLayerStore } from '../../stores/layerStore';

export function TopBar() {
  const toggle = useLayerStore((s) => s.toggle);

  return (
    <header className="h-12 glass flex items-center justify-between px-4 z-50 relative">
      <div className="flex items-center gap-3">
        <Radar className="w-5 h-5 text-accent-cyan" />
        <span className="font-semibold text-sm tracking-wide">ULTIM</span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-zinc-400 bg-surface px-3 py-1 rounded font-mono">
          Mer Noire
        </span>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => toggle('vessels')}
          className="p-2 rounded hover:bg-white/5 transition-colors"
          title="Layers"
        >
          <Layers className="w-4 h-4 text-zinc-400" />
        </button>
        <button
          className="p-2 rounded hover:bg-white/5 transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4 text-zinc-400" />
        </button>
        <button
          className="p-2 rounded hover:bg-white/5 transition-colors"
          title="Help"
        >
          <HelpCircle className="w-4 h-4 text-zinc-400" />
        </button>
      </div>
    </header>
  );
}
