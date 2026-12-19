import { supabase } from "../supabase";
import { sum } from "../domain/calories";
import { isDietStatus, type DietStatus } from "../domain/constants";
import { addDays, monthRange, weekRange, type ISODate } from "../domain/dates";
import { rupturesForDay } from "../domain/ruptures";
import { summarizePeriod, summarizeWeek, weeksTouching, type LogForSummary } from "../domain/summary";

export interface Settings {
  defaultTargetKcal: number;
  weeklyOffPlanLimit: number;
}

export interface Meal { id: string; name: string; category: string; calories: number; isOffPlan: boolean }
export interface Workout {
  id: string;
  routineId: string | null;
  routineName: string;
  durationMinutes: number;
  intensity: string;
  details: string | null;
  caloriesBurned: number | null;
}
export interface Preset { id: string; name: string; calories: number; isOffPlan: boolean; icon: string; category: string | null }

function fail(error: { message: string } | null): asserts error is null {
  if (error) throw new Error(error.message);
}

export async function getSettings(): Promise<Settings> {
  const { data, error } = await supabase
    .from("settings")
    .select("default_target_kcal, weekly_off_plan_limit")
    .maybeSingle();
  fail(error);
  if (data) return { defaultTargetKcal: data.default_target_kcal, weeklyOffPlanLimit: data.weekly_off_plan_limit };
  // Cuentas creadas antes del trigger: crear ajustes por defecto.
  const created = await supabase.from("settings").insert({}).select("default_target_kcal, weekly_off_plan_limit").single();
  fail(created.error);
  return { defaultTargetKcal: created.data.default_target_kcal, weeklyOffPlanLimit: created.data.weekly_off_plan_limit };
}

type LogRow = {
  id: string;
  date: string;
  diet_status: string;
  diet_status_confirmed: boolean;
  target_kcal: number;
  notes: string | null;
  meal_entries: Array<{ id: string; name: string; category: string; calories: number; is_off_plan: boolean; created_at: string }>;
  workout_entries: Array<{
    id: string; routine_id: string | null; routine_name: string; duration_minutes: number; intensity: string;
    details: string | null; calories_burned: number | null; created_at: string;
  }>;
};

const byCreated = (a: { created_at: string }, b: { created_at: string }) => a.created_at.localeCompare(b.created_at);

function toLog(row: LogRow): LogForSummary & { notes: string; meals: Meal[]; workouts: Workout[] } {
  return {
    date: row.date,
    dietStatus: row.diet_status,
    targetKcal: row.target_kcal,
    notes: row.notes ?? "",
    meals: [...row.meal_entries].sort(byCreated).map((m) => ({
      id: m.id, name: m.name, category: m.category, calories: m.calories, isOffPlan: m.is_off_plan,
    })),
    workouts: [...row.workout_entries].sort(byCreated).map((w) => ({
      id: w.id,
      routineId: w.routine_id,
      routineName: w.routine_name,
      durationMinutes: w.duration_minutes,
      intensity: w.intensity,
      details: w.details,
      caloriesBurned: w.calories_burned,
    })),
  };
}

const LOG_SELECT = "id, date, diet_status, diet_status_confirmed, target_kcal, notes, meal_entries(*), workout_entries(*)";

async function getLogs(start: ISODate, end: ISODate) {
  const { data, error } = await supabase
    .from("daily_logs")
    .select(LOG_SELECT)
    .gte("date", start)
    .lte("date", end);
  fail(error);
  return (data as LogRow[]).map(toLog);
}

export async function getDay(date: ISODate) {
  const [{ data, error }, settings] = await Promise.all([
    supabase.from("daily_logs").select(LOG_SELECT).eq("date", date).maybeSingle(),
    getSettings(),
  ]);
  fail(error);
  const log = data ? toLog(data as LogRow) : null;
  const meals: Meal[] = log?.meals ?? [];
  const workouts = log?.workouts ?? [];
  const dietStatus: DietStatus = isDietStatus(log?.dietStatus) ? log.dietStatus : "ON_TRACK";
  // Sin respuesta del usuario no se marca ninguna opción.
  const answered = Boolean(data && (data as LogRow).diet_status_confirmed) || dietStatus !== "ON_TRACK";
  return {
    date,
    dietStatus,
    dietStatusAnswered: answered,
    targetKcal: log?.targetKcal ?? settings.defaultTargetKcal,
    notes: log?.notes ?? "",
    meals,
    workouts,
    consumed: sum(meals.map((m) => m.calories)),
    burned: sum(workouts.map((w) => w.caloriesBurned)),
    workoutMinutes: sum(workouts.map((w) => w.durationMinutes)),
    ruptures: rupturesForDay({ dietStatus, offPlanEntries: meals.filter((m) => m.isOffPlan).length }),
  };
}

export async function getWeekSummary(date: ISODate) {
  const { start, end } = weekRange(date);
  const [logs, settings] = await Promise.all([getLogs(start, end), getSettings()]);
  return summarizeWeek(date, logs, settings.defaultTargetKcal, settings.weeklyOffPlanLimit);
}

export async function getMonthSummary(date: ISODate) {
  const range = monthRange(date);
  const weekStarts = weeksTouching(range);
  // Una sola consulta que cubre las semanas completas que tocan el mes.
  const [logs, settings] = await Promise.all([
    getLogs(weekStarts[0], addDays(weekStarts[weekStarts.length - 1], 6)),
    getSettings(),
  ]);
  const month = summarizePeriod(range, logs, settings.defaultTargetKcal);
  const weeks = weekStarts.map((s) => summarizeWeek(s, logs, settings.defaultTargetKcal, settings.weeklyOffPlanLimit));
  return { ...month, weeks, limit: settings.weeklyOffPlanLimit };
}

export async function listPresets(): Promise<Preset[]> {
  const { data, error } = await supabase
    .from("food_presets")
    .select("id, name, calories, is_off_plan, icon, category")
    .order("is_off_plan")
    .order("name");
  fail(error);
  return data.map((p) => ({
    id: p.id, name: p.name, calories: p.calories, isOffPlan: p.is_off_plan, icon: p.icon, category: p.category,
  }));
}

/** Rutinas recientes (sin repetir) para registrar con un toque. */
export async function recentRoutines(limit = 6) {
  const { data, error } = await supabase
    .from("workout_entries")
    .select("routine_name, duration_minutes, intensity, calories_burned, details")
    .order("created_at", { ascending: false })
    .limit(100);
  fail(error);
  const seen = new Set<string>();
  const out: Array<Omit<Workout, "id" | "routineId">> = [];
  for (const r of data) {
    const key = r.routine_name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      routineName: r.routine_name,
      durationMinutes: r.duration_minutes,
      intensity: r.intensity,
      caloriesBurned: r.calories_burned,
      details: r.details,
    });
    if (out.length >= limit) break;
  }
  return out;
}
