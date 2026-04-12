export type ParkingSource = {
  camera_id: number;
  address: string;
  distance_m: number;
  free_total: number;
  capture_status: string;
  last_updated: string;
};

export type ParkingSearchResponse = {
  total_free: number;
  by_class: Record<string, number>;
  searched_at: string;
  sources: ParkingSource[];
};

export type GeoResolveResponse = {
  lat: number;
  lng: number;
  display_name: string;
};

export type TripSessionResponse = {
  session_id: number;
  status: string;
};

export type TripNotification = {
  type: 'status' | 'alert';
  message: string;
  suggested_lat?: number;
  suggested_lng?: number;
};

export type AdminStatsRequests = {
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  avg_inference_ms: number;
};

export type AdminStatsAvailability = {
  zone_id: string;
  address: string;
  status: 'high' | 'low';
  available_slots: number;
}[];

export type CameraAdmin = {
  id: number;
  address: string;
  status: 'ok' | 'camera_unreachable' | 'unknown';
  last_snapshot_at: string | null;
  lat: number;
  lng: number;
};
