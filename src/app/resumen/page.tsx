import Link from "next/link";
import { PeriodNav } from "@/components/period-nav";
import { Card, Stat } from "@/components/ui";
import { resolveDate, today } from "@/lib/config";
import { formatKcal } from "@/lib/domain/calories";
import { addMonths, formatMonth, formatShort } from "@/lib/domain/dates";
import { ruptureLevel } from "@/lib/domain/ruptures";
import { getMonthSummary, getSettings } from "@/server/queries";

export const dynamic = "force-dynamic";

const LEVEL_TEXT = { OK: "text-emerald-700", AT_LIMIT: "text-amber-700", EXCEEDED: "text-rose-700" } as const;

export default async function SummaryPage({ searchParams }: { searchParams: Promise<{ fecha?: string }> }) {
  const { fecha } = await searchParams;
  const date = resolveDate(fecha);
  const isCurrent = date.slice(0, 7) === today().slice(0, 7);
  const [m, settings] = await Promise.all([getMonthSummary(date), getSettings()]);
  const weeksOverLimit = m.weeks.filter((w) => w.level === "EXCEEDED").length;

  return (
    <>
      <PeriodNav
        basePath="/resumen"
        prev={addMonths(date, -1)}
        next={addMonths(date, 1)}
        current={date.slice(0, 7)}
        label={formatMonth(date)}
        sublabel="Resumen mensual"
        isCurrent={isCurrent}
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Consumidas en el mes" value={formatKcal(m.calories.consumed)} hint={`Prom. ${formatKcal(m.calories.avgConsumed)}/día`} />
        <Stat
          label="Balance vs objetivo"
          value={`${m.calories.balance > 0 ? "+" : ""}${formatKcal(m.calories.balance)}`}
          hint={`${m.calories.daysLogged} días con registro`}
          tone={m.calories.daysLogged === 0 ? "default" : m.calories.balance > 0 ? "bad" : "good"}
        />
        <Stat label="Ejercicio" value={`${Math.round((m.workoutMinutes / 60) * 10) / 10} h`} hint={`${m.workoutCount} sesiones · 🔥 ${formatKcal(m.calories.burned)}`} />
        <Stat
          label="Rupturas"
          value={m.ruptures}
          hint={`${weeksOverLimit} semana(s) sobre el límite de ${settings.weeklyOffPlanLimit}`}
          tone={weeksOverLimit ? "bad" : m.ruptures ? "warn" : "good"}
        />
      </div>

      <Card title="Adherencia a la dieta">
        <div className="flex h-4 overflow-hidden rounded-full bg-slate-100">
          {[
            [m.daysOnTrack, "bg-emerald-500"],
            [m.daysPartial, "bg-amber-400"],
            [m.daysBroken, "bg-rose-500"],
          ].map(([n, cls]) =>
            Number(n) > 0 ? <div key={String(cls)} className={String(cls)} style={{ flex: Number(n) }} /> : null,
          )}
        </div>
        <p className="mt-2 text-sm text-slate-600">
          ✅ {m.daysOnTrack} cumplidos · 🟡 {m.daysPartial} parciales · ❌ {m.daysBroken} rotos · {m.days.length - m.daysOnTrack - m.daysPartial - m.daysBroken} sin registro
        </p>
      </Card>

      <Card title="Por semana (lunes a domingo)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-slate-500">
              <tr>
                <th className="py-1 font-medium">Semana</th>
                <th className="py-1 text-right font-medium">kcal</th>
                <th className="py-1 text-right font-medium">Prom./día</th>
                <th className="py-1 text-right font-medium">Ejercicio</th>
                <th className="py-1 text-right font-medium">Rupturas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {m.weeks.map((w) => (
                <tr key={w.range.start}>
                  <td className="py-2">
                    <Link href={`/semana?fecha=${w.range.start}`} className="font-medium text-emerald-700 hover:underline">
                      {formatShort(w.range.start)} – {formatShort(w.range.end)}
                    </Link>
                  </td>
                  <td className="py-2 text-right tabular-nums">{w.calories.consumed.toLocaleString("es-MX")}</td>
                  <td className="py-2 text-right tabular-nums">{w.calories.avgConsumed.toLocaleString("es-MX")}</td>
                  <td className="py-2 text-right tabular-nums">{w.workoutMinutes} min</td>
                  <td className={`py-2 text-right font-semibold tabular-nums ${LEVEL_TEXT[ruptureLevel(w.ruptures, w.limit)]}`}>
                    {w.ruptures}/{w.limit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
