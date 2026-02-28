import { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';

export function TimelineBar() {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(100);

  return (
    <div className="absolute bottom-0 left-80 right-0 h-14 z-30 glass flex items-center gap-3 px-4">
      <div className="flex items-center gap-1">
        <button className="p-1.5 rounded hover:bg-white/5 transition-colors">
          <SkipBack className="w-3.5 h-3.5 text-zinc-400" />
        </button>
        <button
          onClick={() => setPlaying(!playing)}
          className="p-1.5 rounded hover:bg-white/5 transition-colors"
        >
          {playing ? (
            <Pause className="w-4 h-4 text-accent-cyan" />
          ) : (
            <Play className="w-4 h-4 text-accent-cyan" />
          )}
        </button>
        <button className="p-1.5 rounded hover:bg-white/5 transition-colors">
          <SkipForward className="w-3.5 h-3.5 text-zinc-400" />
        </button>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        className="flex-1 h-1 bg-white/10 rounded-full appearance-none cursor-pointer
                   [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3
                   [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full
                   [&::-webkit-slider-thumb]:bg-accent-cyan"
      />

      <span className="text-[10px] text-zinc-500 font-mono min-w-[50px] text-right">
        {position === 100 ? 'LIVE' : `${position}%`}
      </span>
    </div>
  );
}
