export function wallClockHourOnDate(iso: string, timeZone: string): number {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const hh = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const mm = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return hh + mm / 60;
}

export function ymdInZone(iso: string, timeZone: string): string {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone });
}

export interface Bar {
  status: string;
  leftPct: number;
  widthPct: number;
  note: string;
}

export function barsForDay(
  events: { status: string; start: string; end: string; note: string }[],
  dayYmd: string,
  timeZone: string,
): Bar[] {
  const out: Bar[] = [];
  for (const ev of events) {
    if (ymdInZone(ev.start, timeZone) !== dayYmd) continue;
    const hs = wallClockHourOnDate(ev.start, timeZone);
    const endDay = ymdInZone(ev.end, timeZone);
    let he = wallClockHourOnDate(ev.end, timeZone);
    if (endDay !== dayYmd) he = 24;
    const width = Math.max(0, Math.min(24, he) - Math.max(0, hs));
    if (width <= 0) continue;
    out.push({
      status: ev.status,
      leftPct: (Math.max(0, hs) / 24) * 100,
      widthPct: (width / 24) * 100,
      note: ev.note,
    });
  }
  return out;
}
