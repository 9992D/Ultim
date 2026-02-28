import { useEffect } from 'react';
import { createSSEConnection } from '../services/sse';
import { useVesselStore } from '../stores/vesselStore';

export function useAISStream() {
  const updatePosition = useVesselStore((s) => s.updatePosition);

  useEffect(() => {
    const disconnect = createSSEConnection(
      '/api/v1/stream/ais',
      (data) => {
        const d = data as { mmsi: string; lat: number; lon: number; [key: string]: unknown };
        if (d.mmsi && d.lat != null && d.lon != null) {
          updatePosition(d as Parameters<typeof updatePosition>[0]);
        }
      },
    );
    return disconnect;
  }, [updatePosition]);
}
