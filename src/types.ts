export type DutyStatus = "OFF" | "SB" | "DR" | "ON";

export interface DutyEvent {
  status: DutyStatus;
  start: string;
  end: string;
  hours: number;
  note: string;
}

export interface DailyLog {
  date: string;
  events: DutyEvent[];
  totals: Record<DutyStatus, number>;
}

export interface TripPlanResponse {
  geocoded: {
    current: { lat: number; lon: number; display_name: string };
    pickup: { lat: number; lon: number; display_name: string };
    dropoff: { lat: number; lon: number; display_name: string };
  };
  route: {
    geojson_line: { type: "LineString"; coordinates: [number, number][] };
    distance_miles: number;
    duration_drive_hours: number;
    legs: { from_label: string; to_label: string; distance_m: number; duration_s: number }[];
  };
  stops: {
    lat: number;
    lon: number;
    label: string;
    type: string;
    description: string;
  }[];
  assumptions: Record<string, string | number | boolean | undefined>;
  hos: {
    duty_events: DutyEvent[];
    daily_logs: DailyLog[];
    summary: {
      total_on_duty_h: number;
      total_driving_h: number;
      total_off_duty_h: number;
      cycle_used_end_h: number;
    };
  };
}
