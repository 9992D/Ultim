import { create } from 'zustand';

interface LayerState {
  vessels: boolean;
  tracks: boolean;
  detections: boolean;
  alerts: boolean;
  heatmap: boolean;
  zones: boolean;
  toggle: (layer: keyof Omit<LayerState, 'toggle'>) => void;
}

export const useLayerStore = create<LayerState>((set) => ({
  vessels: true,
  tracks: true,
  detections: true,
  alerts: true,
  heatmap: false,
  zones: false,
  toggle: (layer) => set((s) => ({ [layer]: !s[layer] })),
}));
