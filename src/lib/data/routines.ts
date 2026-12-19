import { supabase } from "../supabase";
import type { ISODate } from "../domain/dates";
import { exerciseProgress, prefillFromLast, type ExerciseLog, type ExerciseTemplate } from "../domain/progress";
import { firstError, routineSchema, routineWorkoutSchema, type ActionResult, type RoutineInput, type RoutineWorkoutInput } from "../validation";
import { notifyDataChanged } from "./live";
import { ensureDailyLog } from "./mutations";

export interface Routine {
  id: string;
  name: string;
  /** Días en que toca (0 = lunes … 6 = domingo); vacío si no tiene día fijo. */
  weekdays: number[];
  exercises: ExerciseTemplate[];
}

function check(error: { message: string; code?: string } | null) {
  if (error) throw Object.assign(new Error(error.message), { code: error.code });
}

const n = (v: number | string) => Number(v);

export async function listRoutines(): Promise<Routine[]> {
  const { data, error } = await supabase
    .from("routines")
    .select("id, name, weekdays, routine_exercises(id, name, position, sets, reps, weight_kg)")
    .order("name");
  check(error);
  return (data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    weekdays: r.weekdays ?? [],
    exercises: [...r.routine_exercises]
      .sort((a, b) => a.position - b.position)
      .map((e) => ({ id: e.id, name: e.name, sets: e.sets, reps: e.reps, weightKg: n(e.weight_kg) })),
  }));
}

async function run(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    const r = await fn();
    if (r.ok) notifyDataChanged();
    return r;
  } catch (e) {
    const err = e as { message?: string; code?: string };
    if (err.code === "23505") return { ok: false, error: "Ya tienes una rutina con ese nombre" };
    if (/fetch|network/i.test(err.message ?? "")) return { ok: false, error: "Sin conexión. Intenta de nuevo" };
    return { ok: false, error: "No se pudo guardar. Intenta de nuevo" };
  }
}

/**
 * Crea o edita una rutina. Al editar, los ejercicios existentes se actualizan
 * (conservan su id y por tanto su historial de progreso), los nuevos se crean
 * y los quitados se borran.
 */
export const saveRoutine = (input: RoutineInput) =>
  run(async () => {
    const parsed = routineSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const { id, name, exercises, weekdays } = parsed.data;

    let routineId = id;
    if (routineId) {
      check((await supabase.from("routines").update({ name, weekdays }).eq("id", routineId)).error);
    } else {
      const created = await supabase.from("routines").insert({ name, weekdays }).select("id").single();
      check(created.error);
      routineId = created.data!.id;
    }

    const existing = await supabase.from("routine_exercises").select("id").eq("routine_id", routineId);
    check(existing.error);
    const keep = new Set(exercises.map((e) => e.id).filter(Boolean));
    const removed = (existing.data ?? []).map((e) => e.id).filter((eid) => !keep.has(eid));
    if (removed.length) check((await supabase.from("routine_exercises").delete().in("id", removed)).error);

    for (const [position, e] of exercises.entries()) {
      const row = { name: e.name, sets: e.sets, reps: e.reps, weight_kg: e.weightKg, position };
      const res = e.id
        ? await supabase.from("routine_exercises").update(row).eq("id", e.id)
        : await supabase.from("routine_exercises").insert({ ...row, routine_id: routineId });
      check(res.error);
    }
    return { ok: true, message: `Rutina "${name}" guardada` };
  });

export const deleteRoutine = (id: string) =>
  run(async () => {
    check((await supabase.from("routines").delete().eq("id", id)).error);
    return { ok: true, message: "Rutina eliminada (el historial se conserva)" };
  });

type LogRow = {
  routine_exercise_id: string | null;
  exercise_name: string;
  sets: number;
  reps: number;
  weight_kg: number;
  workout_entries: { routine_id: string | null; daily_logs: { date: string } | null } | null;
};

async function exerciseLogs(routineId?: string): Promise<Array<ExerciseLog & { routineId: string | null }>> {
  let query = supabase
    .from("workout_exercise_logs")
    .select("routine_exercise_id, exercise_name, sets, reps, weight_kg, workout_entries!inner(routine_id, daily_logs!inner(date))")
    .order("created_at", { ascending: false })
    .limit(2000);
  if (routineId) query = query.eq("workout_entries.routine_id", routineId);
  const { data, error } = await query;
  check(error);
  return (data as unknown as LogRow[])
    .filter((r) => r.workout_entries?.daily_logs?.date)
    .map((r) => ({
      date: r.workout_entries!.daily_logs!.date,
      routineId: r.workout_entries!.routine_id,
      exerciseId: r.routine_exercise_id,
      name: r.exercise_name,
      sets: r.sets,
      reps: r.reps,
      weightKg: n(r.weight_kg),
    }));
}

/** Rutina lista para registrar: ejercicios con los valores de la última vez. */
export async function routineForLogging(routine: Routine) {
  const logs = await exerciseLogs(routine.id);
  return prefillFromLast(routine.exercises, logs);
}

/** Progreso por ejercicio (todas las rutinas o una). */
export async function getProgress(routineId?: string) {
  return exerciseProgress(await exerciseLogs(routineId));
}

/** Registra una sesión hecha a partir de una rutina, con lo que realmente se hizo. */
export const logRoutineWorkout = (input: RoutineWorkoutInput) =>
  run(async () => {
    const parsed = routineWorkoutSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const w = parsed.data;
    const routine = await supabase.from("routines").select("name").eq("id", w.routineId).single();
    check(routine.error);
    const log = await ensureDailyLog(w.date as ISODate);
    const summary = w.exercises.map((e) => `${e.name} ${e.sets}x${e.reps}${e.weightKg ? ` ${e.weightKg}kg` : ""}`).join(", ");
    const entry = await supabase
      .from("workout_entries")
      .insert({
        daily_log_id: log.id,
        routine_id: w.routineId,
        routine_name: routine.data!.name,
        duration_minutes: w.durationMinutes,
        intensity: w.intensity,
        calories_burned: w.caloriesBurned,
        details: w.details ? `${w.details}\n${summary}`.slice(0, 1000) : summary.slice(0, 1000),
      })
      .select("id")
      .single();
    check(entry.error);
    const rows = w.exercises.map((e, position) => ({
      workout_entry_id: entry.data!.id,
      routine_exercise_id: e.routineExerciseId,
      exercise_name: e.name,
      position,
      sets: e.sets,
      reps: e.reps,
      weight_kg: e.weightKg,
    }));
    const inserted = await supabase.from("workout_exercise_logs").insert(rows);
    if (inserted.error) {
      await supabase.from("workout_entries").delete().eq("id", entry.data!.id); // no dejar sesiones a medias
      check(inserted.error);
    }
    return { ok: true, message: `${routine.data!.name}: sesión registrada` };
  });
