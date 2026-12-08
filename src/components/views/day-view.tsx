"use client";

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
  if (day.date !== date) return <div role="status" className="py-16 text-center text-sm text-slate-400">Cargando…</div>;
  return (
    <>
      <Card title="¿Cómo fue la dieta?" action={<DocumentLink kind="dieta" />}>
        <DietStatusPicker key={`${date}-${day.dietStatus}`} date={date} status={day.dietStatus} />
        <div className="mt-3">
          <RuptureMeter count={week.ruptures} limit={week.limit} level={week.level} />
        </div>
      </Card>

      <TodayPlan date={date} />

      <Card title="Calorías">
        <CalorieBar consumed={day.consumed} target={day.targetKcal} burned={day.burned} />
      </Card>

      <Card title="Registro rápido · un toque">
        <PresetGrid date={date} presets={presets} />
      </Card>

      <Card title="Otra comida o bebida">
        <MealEntryTabs date={date} defaultCategory={categoryForHour(currentHour())} />
      </Card>

      <Card title={`Comidas del día (${day.meals.length})`}>
        <MealList meals={day.meals} />
      </Card>

      <Card title={`Ejercicio${day.workoutMinutes ? ` · ${day.workoutMinutes} min` : ""}`} action={<DocumentLink kind="rutina" />}>
        <WorkoutList workouts={day.workouts} />
        <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
          <RoutineQuickPick date={date} />
          <details className="group rounded-xl border border-slate-200 p-3">
            <summary className="cursor-pointer text-sm font-medium text-slate-700">Otra actividad (cardio, deporte, clase…)</summary>
            <div className="mt-3">
              <WorkoutForm date={date} recent={routines} />
            </div>
          </details>
        </div>
      </Card>

      <Card title="Objetivo y notas del día">
        <DayDetails key={`${date}-${day.targetKcal}-${day.notes}`} date={date} notes={day.notes} targetKcal={day.targetKcal} />
      </Card>
    </>
  );
}
