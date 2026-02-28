import { create } from 'zustand';
import type { Vessel, VesselPosition } from '../types';

interface VesselState {
  vessels: Map<string, Vessel>;
  trackPositions: VesselPosition[];
  vesselList: Vessel[];
  updatePosition: (data: Partial<Vessel> & { mmsi: string; lat: number; lon: number }) => void;
  setVessels: (vessels: Vessel[]) => void;
  setTrackPositions: (positions: VesselPosition[]) => void;
}

export const useVesselStore = create<VesselState>((set, get) => ({
  vessels: new Map(),
  trackPositions: [],
  vesselList: [],

  updatePosition: (data) => {
    const vessels = new Map(get().vessels);
    const existing = vessels.get(data.mmsi);
    const vessel: Vessel = {
      risk_score: 0,
      status: 'normal',
      ...existing,
      ...data,
      last_seen: new Date().toISOString(),
    };
    vessels.set(data.mmsi, vessel);
    set({ vessels, vesselList: Array.from(vessels.values()) });
  },

  setVessels: (vesselList) => {
    const vessels = new Map<string, Vessel>();
    for (const v of vesselList) {
      vessels.set(v.mmsi, v);
    }
    set({ vessels, vesselList });
  },

  setTrackPositions: (positions) => set({ trackPositions: positions }),
}));
