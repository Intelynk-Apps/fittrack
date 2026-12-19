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
        basePath="/progreso/"
        prev={addDays(start, -7)}
        next={addDays(start, 7)}
        label={isCurrent ? "Esta semana" : `Semana del ${formatShort(start)}`}
        sublabel={`Del lunes ${formatShort(start)} al domingo ${formatShort(end)}`}
        isCurrent={isCurrent}
      />
      <QueryState query={{ ...query, data: w }} />
      {w && (
        <>
          <Card tone="plaque">
          <RuptureMeter count={w.ruptures} limit={w.limit} level={w.level} />
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
            <Stat label="Consumidas" value={formatKcal(w.calories.consumed)} hint={`${formatKcal(w.calories.avgConsumed)} al día en promedio`} />
            <Stat
              label="Contra tu objetivo"
              value={`${w.calories.balance > 0 ? "+" : ""}${formatKcal(w.calories.balance)}`}
              hint={w.calories.daysLogged === 1 ? "1 día con registro" : `${w.calories.daysLogged} días con registro`}
              tone={w.calories.daysLogged === 0 ? "default" : w.calories.balance > 0 ? "bad" : "good"}
            />
            <Stat label="Ejercicio" value={`${w.workoutMinutes} min`} hint={`${w.workoutCount} ${w.workoutCount === 1 ? "sesión" : "sesiones"}${w.calories.burned ? `, ${formatKcal(w.calories.burned)} quemadas` : ""}`} />
            <Stat
              label="Dieta"
              value={`${w.daysOnTrack}/7`}
              hint={`cumplidos; ${w.daysPartial} parcial, ${w.daysBroken} rota`}
              tone={w.daysBroken > 0 ? "warn" : "good"}
            />
          </div>
          </Card>

          <Card title="Día por día">
            <ul className="-mx-2 -my-1">
              {w.days.map((d) => {
                const future = d.date > todayISO;
                const pct = progressPct(d.consumed, d.target);
                return (
                  <li key={d.date}>
                    <Link href={`/?fecha=${d.date}`} className={`flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-sunken ${future ? "opacity-40" : ""}`}>
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${d.dietStatus ? STATUS_STYLE[d.dietStatus].dot : "border border-line-strong"}`} aria-hidden />
                      <span className="w-16 text-sm">
                        <span className="font-semibold text-ink capitalize">{weekdayShort(d.date)}</span>{" "}
                        <span className="text-muted">{d.date.slice(8)}</span>
                      </span>
                      <span className="hidden w-28 sm:block"><StatusChip status={d.dietStatus} /></span>
                      <span className="flex-1">
                        <span className="block h-1.5 overflow-hidden rounded-full bg-sunken">
                          <span
                            className={`block h-full rounded-full ${d.consumed > d.target ? "bg-bad" : "bg-mark"}`}
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </span>
                      </span>
                      <span className="numeral w-16 text-right text-lg font-semibold text-ink">{d.consumed ? d.consumed.toLocaleString("es-MX") : <span className="text-muted">–</span>}</span>
                      <span className="w-12 text-right text-xs text-ink-soft tabular-nums">{d.workoutMinutes ? `${d.workoutMinutes} min` : ""}</span>
                      <span className="w-6 text-right text-xs font-semibold text-warn">{d.ruptures ? `×${d.ruptures}` : ""}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-xs text-muted">Cada fila: kcal consumidas, minutos de ejercicio y rupturas (×). Toca un día para editarlo.</p>
          </Card>
        </>
      )}
    </>
  );
}
