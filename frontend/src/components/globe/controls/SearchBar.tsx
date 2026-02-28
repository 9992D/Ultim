import { useState, useCallback } from 'react';
import { Search, X } from 'lucide-react';
import { useMapStore } from '../../../stores/mapStore';
import { useVesselStore } from '../../../stores/vesselStore';
import { useSelectionStore } from '../../../stores/selectionStore';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const vessels = useVesselStore((s) => s.vesselList);
  const setViewState = useMapStore((s) => s.setViewState);
  const selectVessel = useSelectionStore((s) => s.selectVessel);

  const results = query.length >= 2
    ? vessels.filter(
        (v) =>
          v.mmsi.includes(query) ||
          v.name?.toLowerCase().includes(query.toLowerCase()) ||
          v.imo?.includes(query),
      ).slice(0, 5)
    : [];

  const handleSelect = useCallback(
    (vessel: (typeof vessels)[0]) => {
      selectVessel(vessel);
      setViewState({ longitude: vessel.lon, latitude: vessel.lat, zoom: 10 });
      setQuery('');
    },
    [selectVessel, setViewState],
  );

  return (
    <div className="absolute top-4 left-4 z-30 w-64">
      <div className="glass rounded-lg">
        <div className="flex items-center gap-2 px-3 py-2">
          <Search className="w-4 h-4 text-zinc-500 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)}
            placeholder="Search MMSI, name, IMO..."
            className="flex-1 bg-transparent text-xs text-zinc-200 placeholder:text-zinc-600
                       outline-none font-mono"
          />
          {query && (
            <button onClick={() => setQuery('')}>
              <X className="w-3.5 h-3.5 text-zinc-500" />
            </button>
          )}
        </div>
        {focused && results.length > 0 && (
          <div className="border-t border-white/5 py-1">
            {results.map((v) => (
              <button
                key={v.mmsi}
                onClick={() => handleSelect(v)}
                className="w-full px-3 py-1.5 text-left hover:bg-white/5 transition-colors"
              >
                <p className="text-xs text-zinc-200 truncate">
                  {v.name ?? 'Unknown'}
                </p>
                <p className="text-[10px] text-zinc-500 font-mono">
                  MMSI {v.mmsi}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
