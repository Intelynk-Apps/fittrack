import { CalorieBar } from "@/components/calorie-bar";
import { DayDetails } from "@/components/day/day-details";
import { DietStatusPicker } from "@/components/day/diet-status-picker";
import { MealForm } from "@/components/day/meal-form";
import { MealList } from "@/components/day/meal-list";
import { PresetGrid } from "@/components/day/preset-grid";
import { WorkoutForm } from "@/components/day/workout-form";
import { WorkoutList } from "@/components/day/workout-list";
import { PeriodNav } from "@/components/period-nav";
import { RuptureMeter } from "@/components/status";
import { Card } from "@/components/ui";
import { currentHour, resolveDate, today } from "@/lib/config";
import { categoryForHour } from "@/lib/domain/calories";
import { addDays, formatLong } from "@/lib/domain/dates";
import { getDay, getWeekSummary, listPresets, recentRoutines } from "@/server/queries";

export const dynamic = "force-dynamic";

export default async function DayPage({ searchParams }: { searchParams: Promise<{ fecha?: string }> }) {
  const { fecha } = await searchParams;
  const date = resolveDate(fecha);
  const isToday = date === today();
  const [day, week, presets, routines] = await Promise.all([
    getDay(date),
    getWeekSummary(date),
    listPresets(),
    recentRoutines(),
  ]);

  return (
    <>
      <PeriodNav
        basePath="/"
        prev={addDays(date, -1)}
        next={addDays(date, 1)}
        current={date}
        label={isToday ? "Hoy" : formatLong(date)}
        sublabel={isToday ? formatLong(date) : undefined}
        isCurrent={isToday}
      />

      <Card title="¿Cómo fue la dieta?">
        <DietStatusPicker key={`${date}-${day.dietStatus}`} date={date} status={day.dietStatus} />
        <div className="mt-3">
          <RuptureMeter count={week.ruptures} limit={week.limit} level={week.level} />
        </div>
      </Card>

      <Card title="Calorías">
        <CalorieBar consumed={day.consumed} target={day.targetKcal} burned={day.burned} />
      </Card>

      <Card title="Registro rápido · un toque">
        <PresetGrid date={date} presets={presets} />
      </Card>

      <Card title="Otra comida o bebida">
        <MealForm date={date} defaultCategory={categoryForHour(currentHour())} />
      </Card>

      <Card title={`Comidas del día (${day.meals.length})`}>
        <MealList meals={day.meals} />
      </Card>

      <Card title={`Ejercicio${day.workoutMinutes ? ` · ${day.workoutMinutes} min` : ""}`}>
        <WorkoutList workouts={day.workouts} />
        <div className="mt-4 border-t border-slate-100 pt-4">
          <WorkoutForm date={date} recent={routines} />
        </div>
      </Card>

      <Card title="Objetivo y notas del día">
        <DayDetails key={date} date={date} notes={day.notes} targetKcal={day.targetKcal} />
      </Card>
    </>
  );
}
