const BASE_URL = '/api/v1';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getVessels: (params?: { bbox?: string }) => {
    const qs = params?.bbox ? `?bbox=${params.bbox}` : '';
    return request<import('../types').Vessel[]>(`/vessels${qs}`);
  },

  getVessel: (mmsi: string) =>
    request<import('../types').Vessel>(`/vessels/${mmsi}`),

  getVesselTrack: (mmsi: string, hours = 24) =>
    request<import('../types').VesselPosition[]>(
      `/vessels/${mmsi}/track?hours=${hours}`,
    ),
};
