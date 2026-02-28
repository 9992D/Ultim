import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { useVesselStore } from '../stores/vesselStore';
import { useEffect } from 'react';

export function useVesselTrack(mmsi: string | null, hours = 24) {
  const setTrackPositions = useVesselStore((s) => s.setTrackPositions);

  const query = useQuery({
    queryKey: ['vessel-track', mmsi, hours],
    queryFn: () => api.getVesselTrack(mmsi!, hours),
    enabled: !!mmsi,
  });

  useEffect(() => {
    if (query.data) {
      setTrackPositions(query.data);
    } else if (!mmsi) {
      setTrackPositions([]);
    }
  }, [query.data, mmsi, setTrackPositions]);

  return query;
}
