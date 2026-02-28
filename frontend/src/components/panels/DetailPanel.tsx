import { motion, AnimatePresence } from 'framer-motion';
import { X, Ship } from 'lucide-react';
import { useSelectionStore } from '../../stores/selectionStore';
import { useVesselTrack } from '../../hooks/useVesselTrack';
import { IdentityTab } from './detail-tabs/IdentityTab';
import { TrackTab } from './detail-tabs/TrackTab';

const TABS = [
  { id: 'identity', label: 'Identity' },
  { id: 'track', label: 'Track' },
] as const;

export function DetailPanel() {
  const { selectedVessel, isOpen, activeTab, clearSelection, setActiveTab } =
    useSelectionStore();

  useVesselTrack(selectedVessel?.mmsi ?? null);

  return (
    <AnimatePresence>
      {isOpen && selectedVessel && (
        <motion.div
          initial={{ x: 480 }}
          animate={{ x: 0 }}
          exit={{ x: 480 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="absolute right-0 top-0 bottom-0 w-[480px] z-40 glass flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
            <div className="flex items-center gap-2 min-w-0">
              <Ship className="w-5 h-5 text-vessel-green shrink-0" />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold truncate">
                  {selectedVessel.name ?? 'Unknown Vessel'}
                </h2>
                <p className="text-xs text-zinc-500 font-mono">
                  MMSI {selectedVessel.mmsi}
                  {selectedVessel.flag && ` · ${selectedVessel.flag}`}
                </p>
              </div>
            </div>
            <button
              onClick={clearSelection}
              className="p-1.5 rounded hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-white/5">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 py-2 text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-accent-cyan border-b-2 border-accent-cyan'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'identity' && (
              <IdentityTab vessel={selectedVessel} />
            )}
            {activeTab === 'track' && (
              <TrackTab vessel={selectedVessel} />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
