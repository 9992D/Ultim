import { create } from 'zustand';

interface MapState {
  viewState: {
    longitude: number;
    latitude: number;
    zoom: number;
    pitch: number;
    bearing: number;
  };
  setViewState: (vs: Partial<MapState['viewState']>) => void;
}

export const useMapStore = create<MapState>((set) => ({
  viewState: {
    longitude: 34.0,
    latitude: 43.0,
    zoom: 4,
    pitch: 0,
    bearing: 0,
  },
  setViewState: (vs) =>
    set((state) => ({ viewState: { ...state.viewState, ...vs } })),
}));
