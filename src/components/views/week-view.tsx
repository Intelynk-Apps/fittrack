"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PeriodNav } from "@/components/period-nav";
import { RuptureMeter, STATUS_STYLE, StatusChip } from "@/components/status";
import { Card, Stat } from "@/components/ui";
import { resolveDate, today } from "@/lib/clock";
import { useLiveQuery } from "@/lib/data/live";
import { getWeekSummary } from "@/lib/data/queries";
import { formatKcal, progressPct } from "@/lib/domain/calories";
import { addDays, formatShort, weekRange, weekdayShort } from "@/lib/domain/dates";
import { QueryState } from "./query-state";

export function WeekView() {
  const date = resolveDate(useSearchParams().get("fecha"));
  const todayISO = today();
  const { start, end } = weekRange(date);
  const isCurrent = start === weekRange(todayISO).start;
  const query = useLiveQuery(`week:${start}`, () => getWeekSummary(start));
  const w = query.data?.range.start === start ? query.data : undefined;

  return (
    <>
      <PeriodNav
        basePath="/semana/"
        prev={addDays(start, -7)}
        next={addDays(start, 7)}
        label={isCurrent ? "Esta semana" : `Semana del ${formatShort(start)}`}
        sublabel={`Lunes ${formatShort(start)} – domingo ${formatShort(end)}`}
        isCurrent={isCurrent}
      />
      <QueryState query={{ ...query, data: w }} />
      {w && (
        <>
          <RuptureMeter count={w.ruptures} limit={w.limit} level={w.level} />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Consumidas" value={formatKcal(w.calories.consumed)} hint={`Prom. ${formatKcal(w.calories.avgConsumed)}/día`} />
            <Stat
              label="Balance vs objetivo"
              value={`${w.calories.balance > 0 ? "+" : ""}${formatKcal(w.calories.balance)}`}
              hint={`${w.calories.daysLogged} días con registro`}
              tone={w.calories.daysLogged === 0 ? "default" : w.calories.balance > 0 ? "bad" : "good"}
            />
            <Stat label="Ejercicio" value={`${w.workoutMinutes} min`} hint={`${w.workoutCount} sesiones · 🔥 ${formatKcal(w.calories.burned)}`} />
            <Stat
              label="Dieta"
              value={`${w.daysOnTrack}/7`}
              hint={`días cumplidos · ${w.daysPartial} parcial · ${w.daysBroken} rota`}
              tone={w.daysBroken > 0 ? "warn" : "good"}
            />
          </div>

          <Card title="Día por día">
            <ul className="divide-y divide-slate-100">
              {w.days.map((d) => {
                const future = d.date > todayISO;
                const pct = progressPct(d.consumed, d.target);
                return (
                  <li key={d.date}>
                    <Link href={`/?fecha=${d.date}`} className={`flex items-center gap-3 py-2 hover:bg-slate-50 ${future ? "opacity-40" : ""}`}>
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${d.dietStatus ? STATUS_STYLE[d.dietStatus].dot : "bg-slate-200"}`} />
                      <span className="w-16 text-sm">
                        <span className="font-semibold">{weekdayShort(d.date)}</span>{" "}
                        <span className="text-slate-500">{d.date.slice(8)}</span>
                      </span>
                      <span className="hidden w-28 sm:block"><StatusChip status={d.dietStatus} /></span>
                      <span className="flex-1">
                        <span className="block h-2 overflow-hidden rounded-full bg-slate-100">
                          <span
                            className={`block h-full ${d.consumed > d.target ? "bg-rose-400" : "bg-emerald-400"}`}
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </span>
                      </span>
                      <span className="w-20 text-right text-sm tabular-nums">{d.consumed ? `${d.consumed}` : "—"}</span>
                      <span className="w-14 text-right text-xs text-sky-700 tabular-nums">{d.workoutMinutes ? `${d.workoutMinutes}′` : ""}</span>
                      <span className="w-6 text-right text-xs text-orange-700">{d.ruptures ? `×${d.ruptures}` : ""}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-xs text-slate-500">kcal consumidas · minutos de ejercicio · ×rupturas. Toca un día para editarlo.</p>
          </Card>
        </>
      )}
    </>
  );
}
