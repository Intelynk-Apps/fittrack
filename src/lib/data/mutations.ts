import { supabase } from "../supabase";
import { currentHour, today } from "../clock";
import { categoryForHour } from "../domain/calories";
import { isDietStatus, isMealCategory } from "../domain/constants";
import type { ISODate } from "../domain/dates";
import { statusAfterOffPlanChange } from "../domain/ruptures";
import {
  dayNotesSchema, dayStatusSchema, firstError, mealSchema, presetMealSchema, presetSchema,
  settingsSchema, workoutSchema, type ActionResult,
} from "../validation";
import { notifyDataChanged } from "./live";
import { getSettings } from "./queries";

/**
 * Mutaciones: validan con zod, escriben en Supabase (RLS asigna el usuario)
 * y devuelven { ok, message | error } en lugar de lanzar excepciones.
 */

function friendly(error: { message: string; code?: string }): ActionResult {
  if (error.code === "23505") return { ok: false, error: "Ya existe un registro con ese nombre" };
  if (/JWT|session/i.test(error.message)) return { ok: false, error: "Tu sesión expiró, vuelve a entrar" };
  if (/fetch|network/i.test(error.message)) return { ok: false, error: "Sin conexión. Intenta de nuevo" };
  return { ok: false, error: "No se pudo guardar. Intenta de nuevo" };
}

async function run(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    const result = await fn();
    if (result.ok) notifyDataChanged();
    return result;
  } catch (e) {
    return friendly(e instanceof Error ? e : { message: String(e) });
  }
}

function check(error: { message: string; code?: string } | null) {
  if (error) throw Object.assign(new Error(error.message), { code: error.code });
}

/** Obtiene o crea el registro del día con el objetivo calórico por defecto. */
export async function ensureDailyLog(date: ISODate): Promise<{ id: string; diet_status: string }> {
  const found = await supabase.from("daily_logs").select("id, diet_status").eq("date", date).maybeSingle();
  check(found.error);
  if (found.data) return found.data;
  const { defaultTargetKcal } = await getSettings();
  const inserted = await supabase
    .from("daily_logs")
    .upsert({ date, target_kcal: defaultTargetKcal }, { onConflict: "user_id,date", ignoreDuplicates: true })
    .select("id, diet_status")
    .maybeSingle();
  check(inserted.error);
  if (inserted.data) return inserted.data;
  // Otro dispositivo lo creó al mismo tiempo.
  const again = await supabase.from("daily_logs").select("id, diet_status").eq("date", date).single();
  check(again.error);
  if (!again.data) throw new Error("No se encontró el día");
  return again.data;
}

/** Sincroniza el estado del día cuando cambian sus entradas fuera de plan. */
async function syncDietStatus(dailyLogId: string) {
  const [log, count] = await Promise.all([
    supabase.from("daily_logs").select("diet_status").eq("id", dailyLogId).maybeSingle(),
    supabase
      .from("meal_entries")
      .select("id", { count: "exact", head: true })
      .eq("daily_log_id", dailyLogId)
      .eq("is_off_plan", true),
  ]);
  check(log.error);
  check(count.error);
  if (!log.data) return;
  const current = isDietStatus(log.data.diet_status) ? log.data.diet_status : "ON_TRACK";
  const next = statusAfterOffPlanChange(current, count.count ?? 0);
  if (next !== current) check((await supabase.from("daily_logs").update({ diet_status: next, diet_status_confirmed: true }).eq("id", dailyLogId)).error);
}

const fields = (fd: FormData) => Object.fromEntries(fd);

export const addMeal = (fd: FormData) =>
  run(async () => {
    const parsed = mealSchema.safeParse(fields(fd));
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const { date, name, category, calories, isOffPlan } = parsed.data;
    const log = await ensureDailyLog(date);
    check((await supabase.from("meal_entries").insert({ daily_log_id: log.id, name, category, calories, is_off_plan: isOffPlan })).error);
    if (isOffPlan) await syncDietStatus(log.id);
    return { ok: true, message: `${name} registrado` };
  });

/** Un toque: registra un alimento frecuente. */
export const addMealFromPreset = (fd: FormData) =>
  run(async () => {
    const parsed = presetMealSchema.safeParse(fields(fd));
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const { date, presetId } = parsed.data;
    const preset = await supabase.from("food_presets").select("*").eq("id", presetId).maybeSingle();
    check(preset.error);
    if (!preset.data) return { ok: false, error: "Ese alimento ya no existe" };
    const p = preset.data;
    const category = parsed.data.category ?? (isMealCategory(p.category) ? p.category : categoryForHour(currentHour()));
    const log = await ensureDailyLog(date);
    check(
      (await supabase.from("meal_entries").insert({
        daily_log_id: log.id, name: p.name, calories: p.calories, is_off_plan: p.is_off_plan, category,
      })).error,
    );
    if (p.is_off_plan) await syncDietStatus(log.id);
    return { ok: true, message: `${p.icon} ${p.name} registrado` };
  });

export const deleteMeal = (id: string) =>
  run(async () => {
    const { data, error } = await supabase.from("meal_entries").delete().eq("id", id).select("daily_log_id, is_off_plan");
    check(error);
    const meal = data?.[0];
    if (meal?.is_off_plan) await syncDietStatus(meal.daily_log_id);
    return { ok: true, message: "Entrada eliminada" };
  });

export const toggleMealOffPlan = (id: string) =>
  run(async () => {
    const found = await supabase.from("meal_entries").select("daily_log_id, is_off_plan").eq("id", id).maybeSingle();
    check(found.error);
    if (!found.data) return { ok: false, error: "La entrada ya no existe" };
    check((await supabase.from("meal_entries").update({ is_off_plan: !found.data.is_off_plan }).eq("id", id)).error);
    await syncDietStatus(found.data.daily_log_id);
    return { ok: true };
  });

export const addWorkout = (fd: FormData) =>
  run(async () => {
    const parsed = workoutSchema.safeParse(fields(fd));
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const w = parsed.data;
    const log = await ensureDailyLog(w.date);
    check(
      (await supabase.from("workout_entries").insert({
        daily_log_id: log.id,
        routine_name: w.routineName,
        duration_minutes: w.durationMinutes,
        intensity: w.intensity,
        details: w.details,
        calories_burned: w.caloriesBurned,
      })).error,
    );
    return { ok: true, message: `${w.routineName}: ${w.durationMinutes} min registrados` };
  });

export const deleteWorkout = (id: string) =>
  run(async () => {
    check((await supabase.from("workout_entries").delete().eq("id", id)).error);
    return { ok: true, message: "Sesión eliminada" };
  });

/** Marca el día como cumplido, parcial o roto. Nunca se bloquea. */
export const setDietStatus = (fd: FormData) =>
  run(async () => {
    const parsed = dayStatusSchema.safeParse(fields(fd));
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const log = await ensureDailyLog(parsed.data.date);
    check((await supabase.from("daily_logs").update({ diet_status: parsed.data.dietStatus, diet_status_confirmed: true }).eq("id", log.id)).error);
    return { ok: true };
  });

export const updateDayDetails = (fd: FormData) =>
  run(async () => {
    const parsed = dayNotesSchema.safeParse(fields(fd));
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const log = await ensureDailyLog(parsed.data.date);
    check(
      (await supabase.from("daily_logs").update({ notes: parsed.data.notes, target_kcal: parsed.data.targetKcal }).eq("id", log.id))
        .error,
    );
    return { ok: true, message: "Día actualizado" };
  });

export const createPreset = (fd: FormData) =>
  run(async () => {
    const parsed = presetSchema.safeParse(fields(fd));
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    const p = parsed.data;
    const { error } = await supabase
      .from("food_presets")
      .insert({ name: p.name, calories: p.calories, is_off_plan: p.isOffPlan, category: p.category, icon: p.icon });
    if (error?.code === "23505") return { ok: false, error: "Ya existe un alimento con ese nombre" };
    check(error);
    return { ok: true, message: `${p.name} agregado` };
  });

export const deletePreset = (id: string) =>
  run(async () => {
    check((await supabase.from("food_presets").delete().eq("id", id)).error);
    return { ok: true, message: "Alimento eliminado" };
  });

export const updateSettings = (fd: FormData) =>
  run(async () => {
    const parsed = settingsSchema.safeParse(fields(fd));
    if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
    await getSettings(); // asegura que la fila exista
    check(
      (await supabase
        .from("settings")
        .update({ default_target_kcal: parsed.data.defaultTargetKcal, weekly_off_plan_limit: parsed.data.weeklyOffPlanLimit })
        .not("user_id", "is", null)).error,
    );
    // El nuevo límite aplica desde hoy: también a los días de hoy en adelante ya creados.
    check((await supabase.from("daily_logs").update({ target_kcal: parsed.data.defaultTargetKcal }).gte("date", today())).error);
    return { ok: true, message: "Ajustes guardados" };
  });
