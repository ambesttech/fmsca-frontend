import type { TripPlanResponse } from "./types";

const API_BASE_URL = "https://fmsca-backend.vercel.app";

export async function planTrip(body: Record<string, unknown>): Promise<TripPlanResponse> {
  const res = await fetch(`${API_BASE_URL}/api/plan/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { detail?: string }).detail || `Request failed (${res.status})`);
  }
  return res.json() as Promise<TripPlanResponse>;
}
