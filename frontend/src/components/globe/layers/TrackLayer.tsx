import { PathLayer, ScatterplotLayer } from '@deck.gl/layers';
import type { VesselPosition } from '../../../types';

export function createTrackLayers(mmsi: string, positions: VesselPosition[]) {
  if (positions.length < 2) return [];

  const path = positions.map((p) => [p.lon, p.lat]);

  // Main track line — smooth continuous line
  const trackLine = new PathLayer({
    id: `track-line-${mmsi}`,
    data: [{ path }],
    getPath: (d: { path: [number, number][] }) => d.path,
    getColor: [59, 130, 246, 180],  // blue
    widthMinPixels: 2.5,
    widthMaxPixels: 5,
    jointRounded: true,
    capRounded: true,
  });

  // Track glow — wider, semi-transparent for glow effect
  const trackGlow = new PathLayer({
    id: `track-glow-${mmsi}`,
    data: [{ path }],
    getPath: (d: { path: [number, number][] }) => d.path,
    getColor: [59, 130, 246, 40],
    widthMinPixels: 8,
    widthMaxPixels: 14,
    jointRounded: true,
    capRounded: true,
  });

  // Track dots at each recorded position
  const trackDots = new ScatterplotLayer<VesselPosition>({
    id: `track-dots-${mmsi}`,
    data: positions,
    getPosition: (d) => [d.lon, d.lat],
    getRadius: 300,
    getFillColor: [59, 130, 246, 200],
    radiusMinPixels: 2,
    radiusMaxPixels: 5,
    pickable: false,
  });

  return [trackGlow, trackLine, trackDots];
}
