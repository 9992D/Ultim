import { useMemo } from 'react';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { useControl } from 'react-map-gl/maplibre';
import type { Layer } from '@deck.gl/core';
import { useVesselStore } from '../../stores/vesselStore';
import { useSelectionStore } from '../../stores/selectionStore';
import { useLayerStore } from '../../stores/layerStore';
import { createVesselLayers } from './layers/VesselLayer';
import { createTrackLayers } from './layers/TrackLayer';

function DeckGLOverlayInner({ layers }: { layers: Layer[] }) {
  const overlay = useControl(() => new MapboxOverlay({ layers }));
  overlay.setProps({ layers });
  return null;
}

export function DeckGLOverlay() {
  const vessels = useVesselStore((s) => s.vesselList);
  const selectedVessel = useSelectionStore((s) => s.selectedVessel);
  const selectVessel = useSelectionStore((s) => s.selectVessel);
  const showVessels = useLayerStore((s) => s.vessels);
  const showTracks = useLayerStore((s) => s.tracks);
  const trackPositions = useVesselStore((s) => s.trackPositions);

  const layers = useMemo(() => {
    const result: Layer[] = [];

    // Track layers first (below vessels)
    if (showTracks && selectedVessel && trackPositions.length > 0) {
      result.push(...createTrackLayers(selectedVessel.mmsi, trackPositions));
    }

    // Vessel layers on top
    if (showVessels) {
      result.push(
        ...createVesselLayers(
          vessels,
          selectVessel,
          selectedVessel?.mmsi ?? null,
        ),
      );
    }

    return result;
  }, [vessels, selectVessel, showVessels, showTracks, selectedVessel, trackPositions]);

  return <DeckGLOverlayInner layers={layers} />;
}
