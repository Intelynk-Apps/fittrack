"use client";

import { Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CalorieBar } from "@/components/calorie-bar";
import { DayMenu } from "@/components/day/day-menu";
import { DietStatusPicker } from "@/components/day/diet-status-picker";
import { MealList } from "@/components/day/meal-list";
import { RegisterSheet } from "@/components/day/register-sheet";
import { WorkoutList } from "@/components/day/workout-list";
import { PlanChecklist, usePlanForDate } from "@/components/diet/plan-checklist";
import { TodayRoutine } from "@/components/gym/today-routine";
import { PeriodNav } from "@/components/period-nav";
import { RuptureMeter } from "@/components/status";
import { Card } from "@/components/ui";
import { resolveDate, today } from "@/lib/clock";
import { useLiveQuery } from "@/lib/data/live";
import { getDay, getWeekSummary, listPresets, recentRoutines } from "@/lib/data/queries";
import { addDays, formatLong } from "@/lib/domain/dates";
import { findPlanEntry } from "@/lib/domain/plan-log";
import { QueryState } from "./query-state";

export function DayView() {
  const date = resolveDate(useSearchParams().get("fecha"));
  const isToday = date === today();
  const query = useLiveQuery(`day:${date}`, () =>
    Promise.all([getDay(date), getWeekSummary(date), listPresets(), recentRoutines()]),
  );
  const day = query.data?.[0];

  return (
    <>
      <PeriodNav
        basePath="/"
        prev={addDays(date, -1)}
        next={addDays(date, 1)}
        label={isToday ? "Hoy" : formatLong(date)}
        sublabel={isToday ? formatLong(date) : undefined}
        isCurrent={isToday}
        actions={day && day.date === date ? <DayMenu date={date} notes={day.notes} targetKcal={day.targetKcal} /> : undefined}
      />
      <QueryState query={query} />
      {query.data && <DayContent date={date} data={query.data} />}
    </>
  );
}

type Data = [
  Awaited<ReturnType<typeof getDay>>,
  Awaited<ReturnType<typeof getWeekSummary>>,
  Awaited<ReturnType<typeof listPresets>>,
  Awaited<ReturnType<typeof recentRoutines>>,
];

function DayContent({ date, data: [day, week, presets, routines] }: { date: string; data: Data }) {
  const [registering, setRegistering] = useState(false);
  const plan = usePlanForDate(date) ?? [];
  // Los datos pueden ser del día anterior mientras carga el nuevo.
  if (day.date !== date) return <div role="status" className="py-16 text-center text-sm text-muted">Cargando…</div>;

  const planIds = new Set(plan.map((m) => findPlanEntry(day.meals, m)?.id).filter(Boolean));
  const others = day.meals.filter((m) => !planIds.has(m.id));
  const empty = !day.meals.length && !day.workouts.length && !plan.length;

  return (
    <>
      <Card tone="plaque">
        <CalorieBar consumed={day.consumed} target={day.targetKcal} burned={day.burned} />
        <div className="mt-5">
          <RuptureMeter count={week.ruptures} limit={week.limit} level={week.level} />
        </div>
      </Card>

      <Card title="¿Cómo vas con la dieta?">
        <DietStatusPicker key={`${date}-${day.dietStatus}-${day.dietStatusAnswered}`} date={date} status={day.dietStatusAnswered ? day.dietStatus : null} />
      </Card>

      <PlanChecklist date={date} entries={day.meals} />

      {others.length > 0 && (
        <Card title={plan.length ? "Fuera del plan" : "Comidas"}>
          <MealList meals={others} />
        </Card>
      )}

      <TodayRoutine key={date} date={date} workouts={day.workouts} />

      {day.workouts.length > 0 && (
        <Card title={`Ejercicio, ${day.workoutMinutes} min`}>
          <WorkoutList workouts={day.workouts} />
        </Card>
      )}

      {empty && (
        <p className="border-t border-line pt-6 text-sm text-muted">
          Aún no registras nada este día. Toca «Registrar» para agregar una comida o tu ejercicio.
        </p>
      )}

      {/* Acción principal: siempre a la mano, encima de la barra inferior. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-30 px-5 sm:sticky sm:bottom-6 sm:px-0">
        <div className="@container mx-auto max-w-2xl">
          <button
            type="button"
            onClick={() => setRegistering(true)}
            aria-haspopup="dialog"
            aria-label="Registrar comida o ejercicio"
            className="pointer-events-auto flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gold px-5 text-base font-extrabold text-on-gold shadow-[0_10px_28px_-12px_rgb(0_0_0/0.55)] transition-colors hover:bg-gold-strong"
          >
            <Plus size={20} strokeWidth={2.5} aria-hidden className="shrink-0" />
            {/* Con letra grande no cabe completo: queda «Registrar» en una sola línea. */}
            <span className="truncate whitespace-nowrap">
              Registrar<span className="@max-[20rem]:hidden"> comida o ejercicio</span>
            </span>
          </button>
        </div>
      </div>

      <RegisterSheet
        open={registering}
        onClose={() => setRegistering(false)}
        date={date}
        presets={presets}
        entries={day.meals}
        recent={routines}
      />
    </>
  );
}
