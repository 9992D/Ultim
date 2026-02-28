export interface Vessel {
  mmsi: string;
  imo?: string;
  name?: string;
  flag?: string;
  ship_type?: number;
  type_label?: string;
  length_m?: number;
  width_m?: number;
  draught_m?: number;
  callsign?: string;
  destination?: string;
  lat: number;
  lon: number;
  sog?: number;
  cog?: number;
  heading?: number;
  nav_status?: number;
  last_seen?: string;
  risk_score: number;
  status: VesselStatus;
}

export type VesselStatus = 'normal' | 'dark_suspect' | 'spoofing' | 'sanctioned';

export interface VesselPosition {
  mmsi: string;
  ts: string;
  lat: number;
  lon: number;
  sog?: number;
  cog?: number;
  heading?: number;
  nav_status?: number;
  source: string;
}

export interface VesselTrack {
  mmsi: string;
  positions: VesselPosition[];
}

export interface Alert {
  id: string;
  alert_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  lat?: number;
  lon?: number;
  vessel_mmsi?: string;
  title: string;
  description?: string;
  created_at: string;
  acknowledged: boolean;
}

export interface Detection {
  id: string;
  scene_id: string;
  satellite: string;
  ts: string;
  lat: number;
  lon: number;
  confidence: number;
  length_est_m?: number;
  matched_mmsi?: string;
  match_status: 'matched' | 'dark_vessel' | 'unmatched';
}

export interface FeedEvent {
  id: string;
  type: 'ais' | 'detection' | 'alert' | 'osint';
  title: string;
  description?: string;
  ts: string;
  vessel_mmsi?: string;
  lat?: number;
  lon?: number;
  severity?: string;
}
