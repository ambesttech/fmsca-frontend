import { useMemo, useState } from "react";
import { planTrip } from "./api";
import type { TripPlanResponse } from "./types";
import { RouteMap } from "./components/RouteMap";
import { EldSheets } from "./components/EldSheets";

const defaultTz =
  typeof Intl !== "undefined"
    ? Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
    : "UTC";

const example = {
  current_location: "Denver, CO",
  pickup_location: "Kansas City, MO",
  dropoff_location: "Dallas, TX",
  cycle_used_hrs: 12,
};

export default function App() {
  const [currentLocation, setCurrentLocation] = useState(example.current_location);
  const [pickupLocation, setPickupLocation] = useState(example.pickup_location);
  const [dropoffLocation, setDropoffLocation] = useState(example.dropoff_location);
  const [cycleUsed, setCycleUsed] = useState(String(example.cycle_used_hrs));
  const [tripStart, setTripStart] = useState("");
  const [logTz, setLogTz] = useState(defaultTz);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TripPlanResponse | null>(null);

  const canSubmit = useMemo(() => {
    return (
      currentLocation.trim().length > 2 &&
      pickupLocation.trim().length > 2 &&
      dropoffLocation.trim().length > 2 &&
      !Number.isNaN(Number(cycleUsed))
    );
  }, [currentLocation, pickupLocation, dropoffLocation, cycleUsed]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setData(null);
    try {
      const payload: Record<string, unknown> = {
        current_location: currentLocation.trim(),
        pickup_location: pickupLocation.trim(),
        dropoff_location: dropoffLocation.trim(),
        cycle_used_hrs: Number(cycleUsed),
        log_timezone: logTz.trim() || "UTC",
      };
      if (tripStart.trim()) payload.trip_start = new Date(tripStart).toISOString();
      const res = await planTrip(payload);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 lg:px-8">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
              ELD Trip Studio
            </p>
            <h1 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
              Plan a load, preview the map, and sketch compliant-looking duty grids.
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Geocoding uses OpenStreetMap Nominatim; routing uses the public OSRM demo service; map tiles
              are OpenStreetMap. Hours-of-service logic is intentionally simplified for visualization—always
              follow your certified ELD and current regulations in real operations.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-sm text-slate-600 shadow-soft backdrop-blur">
            <div className="font-semibold text-slate-900">Modeled rules</div>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Property-carrying, 70 h / 8 days (simplified)</li>
              <li>No adverse driving conditions</li>
              <li>Pickup &amp; dropoff: 1 h on-duty each</li>
              <li>Fuel modeled every 1,000 mi (30 min on-duty)</li>
            </ul>
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <form
            onSubmit={onSubmit}
            className="h-fit space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft"
          >
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Current location
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm outline-none ring-road-500/40 transition focus:border-road-500 focus:bg-white focus:ring"
                value={currentLocation}
                onChange={(e) => setCurrentLocation(e.target.value)}
                placeholder="City, state or full address"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pickup location
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm outline-none ring-road-500/40 transition focus:border-road-500 focus:bg-white focus:ring"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="Shipper / pickup address"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Dropoff location
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm outline-none ring-road-500/40 transition focus:border-road-500 focus:bg-white focus:ring"
                value={dropoffLocation}
                onChange={(e) => setDropoffLocation(e.target.value)}
                placeholder="Receiver / drop address"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Cycle used (h)
                </label>
                <input
                  type="number"
                  min={0}
                  max={70}
                  step={0.25}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm outline-none ring-road-500/40 transition focus:border-road-500 focus:bg-white focus:ring"
                  value={cycleUsed}
                  onChange={(e) => setCycleUsed(e.target.value)}
                />
                <p className="text-[11px] text-slate-500">On-duty hours already used in the 70/8 window.</p>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Log timezone (IANA)
                </label>
                <input
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm outline-none ring-road-500/40 transition focus:border-road-500 focus:bg-white focus:ring"
                  value={logTz}
                  onChange={(e) => setLogTz(e.target.value)}
                  placeholder="America/Chicago"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Trip start (optional)
              </label>
              <input
                type="datetime-local"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm outline-none ring-road-500/40 transition focus:border-road-500 focus:bg-white focus:ring"
                value={tripStart}
                onChange={(e) => setTripStart(e.target.value)}
              />
              <p className="text-[11px] text-slate-500">Defaults to “now” in UTC if left blank.</p>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!canSubmit || loading}
              className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/25 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {loading ? "Planning route…" : "Build route & ELD preview"}
            </button>
          </form>

          <section className="space-y-6">
            {!data && (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-white/60 p-8 text-sm text-slate-600">
                Your map, stop list, and multi-day duty grids will appear here after you run a plan.
              </div>
            )}
            {data && (
              <>
                <RouteMap data={data} />
                <div className="grid gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft sm:grid-cols-3">
                  <Stat label="Total miles" value={`${data.route.distance_miles}`} hint="OSRM driving distance" />
                  <Stat
                    label="Pure drive time"
                    value={`${data.route.duration_drive_hours} h`}
                    hint="Before mandatory breaks"
                  />
                  <Stat
                    label="Cycle after trip"
                    value={`${data.hos.summary.cycle_used_end_h} h`}
                    hint="Simplified rolling model"
                  />
                </div>
                <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft">
                  <h2 className="font-display text-lg font-semibold text-slate-900">Resolved places</h2>
                  <dl className="mt-4 space-y-3 text-sm text-slate-700">
                    <Row k="Current" v={data.geocoded.current.display_name} />
                    <Row k="Pickup" v={data.geocoded.pickup.display_name} />
                    <Row k="Dropoff" v={data.geocoded.dropoff.display_name} />
                  </dl>
                </div>
                <EldSheets logs={data.hos.daily_logs} timeZone={String(data.assumptions.log_timezone ?? logTz)} />
              </>
            )}
          </section>
        </div>

        <footer className="border-t border-slate-200/80 pt-6 text-xs text-slate-500">
          Demo project: respect Nominatim/OSRM usage policies; do not use as a compliance system.
        </footer>
      </div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="space-y-1">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      <div className="font-display text-2xl font-semibold text-slate-900">{value}</div>
      <div className="text-[11px] text-slate-500">{hint}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
      <dt className="font-medium text-slate-500">{k}</dt>
      <dd className="sm:max-w-[70%] sm:text-right">{v}</dd>
    </div>
  );
}
