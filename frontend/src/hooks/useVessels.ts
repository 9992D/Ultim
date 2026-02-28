import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { useVesselStore } from '../stores/vesselStore';
import { useEffect } from 'react';

export function useVessels(bbox?: string) {
  const setVessels = useVesselStore((s) => s.setVessels);

  const query = useQuery({
    queryKey: ['vessels', bbox],
    queryFn: () => api.getVessels(bbox ? { bbox } : undefined),
    refetchInterval: 30_000,
  });

  useEffect(() => {
    if (query.data) {
      setVessels(query.data);
    }
  }, [query.data, setVessels]);

  return query;
}
