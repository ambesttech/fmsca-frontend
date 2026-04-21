import type { DailyLog, DutyStatus } from "../types";
import { barsForDay } from "../eldLayout";

const dutyOrder: DutyStatus[] = ["OFF", "SB", "DR", "ON"];

const dutyLabel: Record<DutyStatus, string> = {
  OFF: "Off duty",
  SB: "Sleeper berth",
  DR: "Driving",
  ON: "On duty (N)",
};

const dutySwatch: Record<DutyStatus, string> = {
  OFF: "bg-slate-400",
  SB: "bg-indigo-500",
  DR: "bg-emerald-500",
  ON: "bg-amber-500",
};

function GridDay({ log, timeZone }: { log: DailyLog; timeZone: string }) {
  const hours = Array.from({ length: 25 }, (_, i) => i);
  const barsByStatus: Record<string, ReturnType<typeof barsForDay>> = {
    OFF: [],
    SB: [],
    DR: [],
    ON: [],
  };
  for (const st of dutyOrder) {
    const evs = log.events.filter((e) => e.status === st);
    barsByStatus[st] = barsForDay(evs, log.date, timeZone);
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Driver&apos;s daily duty status
          </div>
          <div className="mt-1 font-display text-xl font-semibold text-slate-900">
            {log.date}{" "}
            <span className="text-sm font-medium text-slate-500">({timeZone})</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600 sm:grid-cols-4">
          {dutyOrder.map((k) => (
            <div key={k} className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${dutySwatch[k]}`} />
              <span>
                <span className="font-medium text-slate-800">{k}</span>{" "}
                <span className="text-slate-500">{log.totals[k] ?? 0}h</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <div className="min-w-[880px]">
          <div className="mb-2 flex justify-between text-[10px] font-medium uppercase tracking-wide text-slate-400">
            {hours.slice(0, 24).map((h) => (
              <div key={h} className="w-0 flex-1 text-center">
                {h % 6 === 0 ? `${h}:00` : ""}
              </div>
            ))}
          </div>

          {dutyOrder.map((row) => (
            <div
              key={row}
              className="relative grid h-10 border-t border-slate-100"
              style={{ gridTemplateColumns: "120px 1fr" }}
            >
              <div className="flex items-center border-r border-slate-100 pr-3 text-xs font-medium text-slate-700">
                {dutyLabel[row]}
              </div>
              <div className="relative">
                <div className="absolute inset-0 grid grid-cols-[repeat(24,minmax(0,1fr))]">
                  {hours.slice(0, 24).map((h) => (
                    <div key={h} className="border-l border-slate-100/80" />
                  ))}
                </div>
                {barsByStatus[row].map((b, idx) => (
                  <div
                    key={idx}
                    title={b.note}
                    className={`absolute top-1 bottom-1 rounded-md ${dutySwatch[row as DutyStatus]} shadow-sm ring-1 ring-black/5`}
                    style={{ left: `${b.leftPct}%`, width: `${b.widthPct}%` }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 text-[11px] leading-relaxed text-slate-500">
        Bars are drawn from timestamps in your selected log timezone. This is a simplified instructional
        layout, not a certified ELD record.
      </div>
    </div>
  );
}

export function EldSheets({ logs, timeZone }: { logs: DailyLog[]; timeZone: string }) {
  if (!logs.length) return null;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold text-slate-900">ELD-style daily grids</h2>
        <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
          {logs.length} day{logs.length > 1 ? "s" : ""}
        </span>
      </div>
      <div className="space-y-5">
        {logs.map((log) => (
          <GridDay key={log.date} log={log} timeZone={timeZone} />
        ))}
      </div>
    </div>
  );
}
