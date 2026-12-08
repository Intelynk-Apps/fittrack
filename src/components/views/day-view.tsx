"use client";

import { ChevronDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { CalorieBar } from "@/components/calorie-bar";
import { DayDetails } from "@/components/day/day-details";
import { DietStatusPicker } from "@/components/day/diet-status-picker";
import { MealEntryTabs } from "@/components/day/meal-entry-tabs";
import { TodayPlan } from "@/components/diet/today-plan";
import { DocumentLink } from "@/components/documents/document-card";
import { RoutineQuickPick } from "@/components/gym/routine-quick-pick";
import { MealList } from "@/components/day/meal-list";
import { PresetGrid } from "@/components/day/preset-grid";
import { WorkoutForm } from "@/components/day/workout-form";
import { WorkoutList } from "@/components/day/workout-list";
import { PeriodNav } from "@/components/period-nav";
import { RuptureMeter } from "@/components/status";
import { Card } from "@/components/ui";
import { currentHour, resolveDate, today } from "@/lib/clock";
import { useLiveQuery } from "@/lib/data/live";
import { getDay, getWeekSummary, listPresets, recentRoutines } from "@/lib/data/queries";
import { categoryForHour } from "@/lib/domain/calories";
import { addDays, formatLong } from "@/lib/domain/dates";
import { QueryState } from "./query-state";

export function DayView() {
  const date = resolveDate(useSearchParams().get("fecha"));
  const isToday = date === today();
  const query = useLiveQuery(`day:${date}`, () =>
    Promise.all([getDay(date), getWeekSummary(date), listPresets(), recentRoutines()]),
  );

  return (
    <>
      <PeriodNav
        basePath="/"
        prev={addDays(date, -1)}
        next={addDays(date, 1)}
        label={isToday ? "Hoy" : formatLong(date)}
        sublabel={isToday ? formatLong(date) : undefined}
        isCurrent={isToday}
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
  // Los datos pueden ser del día anterior mientras carga el nuevo.
  if (day.date !== date) return <div role="status" className="py-16 text-center text-sm text-muted">Cargando…</div>;
  return (
    <>
      <Card tone="plaque">
        <CalorieBar consumed={day.consumed} target={day.targetKcal} burned={day.burned} />
        <div className="mt-5">
          <RuptureMeter count={week.ruptures} limit={week.limit} level={week.level} />
        </div>
      </Card>

      <Card title="¿Cómo fue la dieta?" action={<DocumentLink kind="dieta" />}>
        <DietStatusPicker key={`${date}-${day.dietStatus}`} date={date} status={day.dietStatus} />
      </Card>

      <TodayPlan date={date} />

      <Card title="Registro rápido">
        <PresetGrid date={date} presets={presets} />
      </Card>

      <Card title="Otra comida o bebida">
        <MealEntryTabs date={date} defaultCategory={categoryForHour(currentHour())} />
      </Card>

      <Card
        title={day.meals.length ? `Comidas del día (${day.meals.length})` : "Comidas del día"}
      >
        <MealList meals={day.meals} />
      </Card>

      <Card title={day.workoutMinutes ? `Ejercicio, ${day.workoutMinutes} min` : "Ejercicio"} action={<DocumentLink kind="rutina" />}>
        <WorkoutList workouts={day.workouts} />
        <div className="mt-4 space-y-4">
          <RoutineQuickPick date={date} />
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm text-muted marker:hidden hover:text-ink">
              Registrar otra actividad
              <ChevronDown size={16} strokeWidth={1.75} aria-hidden className="transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-3">
              <WorkoutForm date={date} recent={routines} />
            </div>
          </details>
        </div>
      </Card>

      <details className="group border-t border-line pt-6">
        <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-semibold tracking-tight text-ink marker:hidden">
          Notas y objetivo del día
          <ChevronDown size={16} strokeWidth={1.75} aria-hidden className="text-muted transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-4">
          <DayDetails key={`${date}-${day.targetKcal}-${day.notes}`} date={date} notes={day.notes} targetKcal={day.targetKcal} />
        </div>
      </details>
    </>
  );
}
