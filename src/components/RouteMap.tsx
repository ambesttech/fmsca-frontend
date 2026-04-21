import { MapContainer, Polyline, TileLayer, CircleMarker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { TripPlanResponse } from "../types";

const stopColors: Record<string, string> = {
  current: "#0ea5e9",
  pickup: "#f97316",
  dropoff: "#a855f7",
  fuel: "#22c55e",
};

export function RouteMap({ data }: { data: TripPlanResponse }) {
  const coords = data.route.geojson_line.coordinates.map(
    (c) => [c[1], c[0]] as L.LatLngExpression,
  );
  const bounds = L.latLngBounds(coords);

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-inner">
      <MapContainer
        bounds={bounds}
        boundsOptions={{ padding: [28, 28] }}
        className="h-full w-full z-0"
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline
          pathOptions={{ color: "#2563eb", weight: 5, opacity: 0.92 }}
          positions={coords}
        />
        {data.stops.map((s) => (
          <CircleMarker
            key={`${s.label}-${s.lat}-${s.lon}`}
            center={[s.lat, s.lon]}
            radius={s.type === "fuel" ? 7 : 10}
            pathOptions={{
              color: "#0f172a",
              weight: 2,
              fillColor: stopColors[s.type] ?? "#64748b",
              fillOpacity: 0.95,
            }}
          >
            <Popup>
              <div className="min-w-[200px]">
                <div className="text-sm font-semibold text-slate-900">{s.label}</div>
                <div className="mt-1 text-xs text-slate-600">{s.description}</div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <div className="pointer-events-none absolute left-4 top-4 z-[1000] rounded-xl bg-white/90 px-3 py-2 text-xs text-slate-700 shadow-soft backdrop-blur">
        <div className="font-semibold text-slate-900">Route overview</div>
        <div className="mt-1 space-y-0.5">
          <div>
            <span className="text-slate-500">Distance:</span>{" "}
            <span className="font-medium">{data.route.distance_miles} mi</span>
          </div>
          <div>
            <span className="text-slate-500">Drive time (routing):</span>{" "}
            <span className="font-medium">{data.route.duration_drive_hours} h</span>
          </div>
        </div>
      </div>
    </div>
  );
}
