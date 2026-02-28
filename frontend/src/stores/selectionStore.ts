import { create } from 'zustand';
import type { Vessel } from '../types';

interface SelectionState {
  selectedVessel: Vessel | null;
  isOpen: boolean;
  activeTab: string;
  selectVessel: (vessel: Vessel) => void;
  clearSelection: () => void;
  setActiveTab: (tab: string) => void;
}

export const useSelectionStore = create<SelectionState>((set) => ({
  selectedVessel: null,
  isOpen: false,
  activeTab: 'identity',
  selectVessel: (vessel) => set({ selectedVessel: vessel, isOpen: true }),
  clearSelection: () => set({ selectedVessel: null, isOpen: false }),
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
