import { useCallback } from 'react';
import Map from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { ViewStateChangeEvent, MapRef } from 'react-map-gl/maplibre';
import { useMapStore } from '../../stores/mapStore';
import { useSelectionStore } from '../../stores/selectionStore';
import { DeckGLOverlay } from './DeckGLOverlay';

const DARK_BASEMAP = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

export function GlobeView() {
  const viewState = useMapStore((s) => s.viewState);
  const setViewState = useMapStore((s) => s.setViewState);
  const clearSelection = useSelectionStore((s) => s.clearSelection);

  const onMove = useCallback(
    (evt: ViewStateChangeEvent) => {
      setViewState(evt.viewState);
    },
    [setViewState],
  );

  const onMapLoad = useCallback((evt: { target: MapRef['getMap'] extends () => infer R ? R : never }) => {
    const map = evt.target;
    map.setProjection({ type: 'globe' });
  }, []);

  const onClick = useCallback(
    (evt: { originalEvent: MouseEvent }) => {
      // Only clear if clicking on the map background (not on a deck.gl object)
      const target = evt.originalEvent.target as HTMLElement;
      if (target.tagName === 'CANVAS') {
        clearSelection();
      }
    },
    [clearSelection],
  );

  return (
    <Map
      {...viewState}
      onMove={onMove}
      onClick={onClick}
      onLoad={onMapLoad}
      style={{ width: '100%', height: '100%' }}
      mapStyle={DARK_BASEMAP}
      attributionControl={false}
    >
      <DeckGLOverlay />
    </Map>
  );
}
