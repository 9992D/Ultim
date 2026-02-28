import { ScatterplotLayer } from '@deck.gl/layers';
import type { PickingInfo } from '@deck.gl/core';
import type { Vessel, VesselStatus } from '../../../types';

const STATUS_COLORS: Record<VesselStatus, [number, number, number]> = {
  normal: [34, 197, 94],       // green
  dark_suspect: [239, 68, 68], // red
  spoofing: [249, 115, 22],    // orange
  sanctioned: [220, 38, 38],   // dark red
};

export function createVesselLayers(
  vessels: Vessel[],
  onSelect: (vessel: Vessel) => void,
  selectedMmsi: string | null,
) {
  // Outer glow layer — larger, semi-transparent
  const glowLayer = new ScatterplotLayer<Vessel>({
    id: 'vessels-glow',
    data: vessels,
    getPosition: (d) => [d.lon, d.lat],
    getRadius: 2000,
    getFillColor: (d) => {
      const c = STATUS_COLORS[d.status] ?? STATUS_COLORS.normal;
      const isSelected = d.mmsi === selectedMmsi;
      return [...c, isSelected ? 80 : 40] as [number, number, number, number];
    },
    radiusMinPixels: 8,
    radiusMaxPixels: 24,
    pickable: false,
    antialiasing: true,
    updateTriggers: {
      getFillColor: [vessels.length, selectedMmsi],
    },
  });

  // Core dot layer — bright, pickable
  const coreLayer = new ScatterplotLayer<Vessel>({
    id: 'vessels-core',
    data: vessels,
    getPosition: (d) => [d.lon, d.lat],
    getRadius: 600,
    getFillColor: (d) => {
      const c = STATUS_COLORS[d.status] ?? STATUS_COLORS.normal;
      return [...c, 255] as [number, number, number, number];
    },
    getLineColor: (d) => {
      const isSelected = d.mmsi === selectedMmsi;
      return isSelected ? [255, 255, 255, 255] : [255, 255, 255, 60];
    },
    lineWidthMinPixels: 1,
    stroked: true,
    radiusMinPixels: 4,
    radiusMaxPixels: 14,
    pickable: true,
    antialiasing: true,
    onClick: ({ object }: PickingInfo<Vessel>) => {
      if (object) onSelect(object);
    },
    updateTriggers: {
      getFillColor: [vessels.length],
      getLineColor: [selectedMmsi],
    },
  });

  return [glowLayer, coreLayer];
}
