"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PeriodNav } from "@/components/period-nav";
import { Card, Stat } from "@/components/ui";
import { resolveDate, today } from "@/lib/clock";
import { useLiveQuery } from "@/lib/data/live";
import { getMonthSummary } from "@/lib/data/queries";
import { formatKcal } from "@/lib/domain/calories";
import { addMonths, formatMonth, formatShort, monthRange } from "@/lib/domain/dates";
import { QueryState } from "./query-state";

const LEVEL_TEXT = { OK: "text-ink", AT_LIMIT: "text-warn", EXCEEDED: "text-bad" } as const;

export function SummaryView() {
  const date = resolveDate(useSearchParams().get("fecha"));
  const { start } = monthRange(date);
  const isCurrent = start.slice(0, 7) === today().slice(0, 7);
  const query = useLiveQuery(`month:${start}`, () => getMonthSummary(start));
  const m = query.data?.range.start === start ? query.data : undefined;
  const weeksOverLimit = m ? m.weeks.filter((w) => w.level === "EXCEEDED").length : 0;

  return (
    <>
      <PeriodNav
        basePath="/progreso/?vista=mes"
        prev={addMonths(start, -1)}
        next={addMonths(start, 1)}
        label={formatMonth(start)}
        sublabel="Resumen del mes"
        isCurrent={isCurrent}
      />
      <QueryState query={{ ...query, data: m }} />
      {m && m.calories.daysLogged === 0 && m.workoutCount === 0 && (
        <p className="border-t border-line pt-6 text-sm text-muted">Aún no hay registros en este mes. Cuando registres comidas o ejercicio, aquí verás tus totales.</p>
      )}
      {m && (m.calories.daysLogged > 0 || m.workoutCount > 0) && (
        <>
          <Card tone="plaque">
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
            <Stat label="Consumidas en el mes" value={formatKcal(m.calories.consumed)} hint={`${formatKcal(m.calories.avgConsumed)} al día en promedio`} />
            <Stat
              label="Contra tu objetivo"
              value={`${m.calories.balance > 0 ? "+" : ""}${formatKcal(m.calories.balance)}`}
              hint={m.calories.daysLogged === 1 ? "1 día con registro" : `${m.calories.daysLogged} días con registro`}
              tone={m.calories.daysLogged === 0 ? "default" : m.calories.balance > 0 ? "bad" : "good"}
            />
            <Stat label="Ejercicio" value={`${Math.round((m.workoutMinutes / 60) * 10) / 10} h`} hint={`${m.workoutCount} ${m.workoutCount === 1 ? "sesión" : "sesiones"}${m.calories.burned ? `, ${formatKcal(m.calories.burned)} quemadas` : ""}`} />
            <Stat
              label="Rupturas"
              value={m.ruptures}
              hint={weeksOverLimit === 1 ? `1 semana pasó de ${m.limit} por semana` : `${weeksOverLimit} semanas pasaron de ${m.limit} por semana`}
              tone={weeksOverLimit ? "bad" : m.ruptures ? "warn" : "good"}
            />
          </div>
          </Card>

          <Card title="Adherencia a la dieta">
            <div className="flex h-2.5 gap-[2px] overflow-hidden rounded-full bg-sunken">
              {([
                [m.daysOnTrack, "bg-good"],
                [m.daysPartial, "bg-warn"],
                [m.daysBroken, "bg-bad"],
              ] as const).map(([n, cls]) => (n > 0 ? <div key={cls} className={cls} style={{ flex: n }} /> : null))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
              {([
                [m.daysOnTrack, m.daysOnTrack === 1 ? "cumplido" : "cumplidos", "bg-good"],
                [m.daysPartial, m.daysPartial === 1 ? "parcial" : "parciales", "bg-warn"],
                [m.daysBroken, m.daysBroken === 1 ? "roto" : "rotos", "bg-bad"],
                [m.days.length - m.daysOnTrack - m.daysPartial - m.daysBroken, "sin registro", "border border-line-strong"],
              ] as const).map(([n, label, dot]) => (
                <li key={dot} className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${dot}`} aria-hidden />
                  <span className="numeral text-lg font-semibold text-ink">{n}</span> {label}
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Por semana">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted">
                  <tr>
                    <th className="py-1 font-medium">Semana</th>
                    <th className="py-1 text-right font-medium">kcal</th>
                    <th className="py-1 text-right font-medium">Al día</th>
                    <th className="py-1 text-right font-medium">Ejercicio</th>
                    <th className="py-1 text-right font-medium">Rupturas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {m.weeks.map((w) => {
                    // Semanas sin registros (futuras o vacías): guiones en vez de ceros.
                    const empty = w.calories.daysLogged === 0 && w.workoutCount === 0 && w.ruptures === 0;
                    const future = w.range.start > today();
                    const dash = <span className="text-muted">–</span>;
                    return (
                      <tr key={w.range.start} className={future ? "text-muted" : ""}>
                        <td>
                          <Link href={`/progreso/?fecha=${w.range.start}`} className="-my-1 inline-flex min-h-11 items-center font-semibold text-gold-ink underline-offset-2 hover:underline">
                            {formatShort(w.range.start)} al {formatShort(w.range.end)}
                          </Link>
                        </td>
                        <td className="text-right tabular-nums">{empty ? dash : w.calories.consumed.toLocaleString("es-MX")}</td>
                        <td className="text-right tabular-nums">{empty ? dash : w.calories.avgConsumed.toLocaleString("es-MX")}</td>
                        <td className="text-right tabular-nums">{empty ? dash : `${w.workoutMinutes} min`}</td>
                        <td className={`text-right font-semibold tabular-nums ${empty ? "" : LEVEL_TEXT[w.level]}`}>
                          {empty ? dash : `${w.ruptures}/${w.limit}`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </>
  );
}
