import { z } from "zod";
import { DIET_STATUSES, INTENSITIES, MEAL_CATEGORIES } from "./domain/constants";
import { isISODate } from "./domain/dates";

const isoDate = z.string().refine(isISODate, "Fecha inválida");
const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal("false"), z.literal("")])
  .optional()
  .transform((v) => v === "on" || v === "true");
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));
const optionalInt = (max: number) =>
  z
    .union([z.literal(""), z.coerce.number().int().min(0).max(max)])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v));

export const mealSchema = z.object({
  date: isoDate,
  name: z.string().trim().min(1, "Escribe qué comiste").max(120),
  category: z.enum(MEAL_CATEGORIES),
  calories: z.coerce.number().int().min(0).max(10000),
  isOffPlan: checkbox,
});

export const presetMealSchema = z.object({
  date: isoDate,
  presetId: z.string().min(1),
  category: z.enum(MEAL_CATEGORIES).optional(),
});

export const workoutSchema = z.object({
  date: isoDate,
  routineName: z.string().trim().min(1, "Indica la rutina").max(120),
  durationMinutes: z.coerce.number().int().min(1, "Duración mínima 1 min").max(1440),
  intensity: z.enum(INTENSITIES),
  details: optionalText(1000),
  caloriesBurned: optionalInt(10000),
});

export const dayStatusSchema = z.object({
  date: isoDate,
  dietStatus: z.enum(DIET_STATUSES),
});

export const dayNotesSchema = z.object({
  date: isoDate,
  notes: optionalText(2000),
  targetKcal: z.coerce.number().int().min(500).max(10000),
});

export const presetSchema = z.object({
  name: z.string().trim().min(1, "Nombre requerido").max(80),
  calories: z.coerce.number().int().min(0).max(10000),
  isOffPlan: checkbox,
  category: z
    .union([z.literal(""), z.enum(MEAL_CATEGORIES)])
    .optional()
    .transform((v) => (v ? v : null)),
  icon: z
    .string()
    .trim()
    .max(8)
    .optional()
    .transform((v) => v || "🍽️"),
});

export const settingsSchema = z.object({
  defaultTargetKcal: z.coerce.number().int().min(500).max(10000),
  weeklyOffPlanLimit: z.coerce.number().int().min(0).max(14),
});

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Datos inválidos";
}

const exerciseInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Cada ejercicio necesita nombre").max(80),
  sets: z.coerce.number().int().min(1, "Mínimo 1 serie").max(20),
  reps: z.coerce.number().int().min(1, "Mínimo 1 repetición").max(100),
  weightKg: z.coerce.number().min(0).max(1000),
});

export const routineSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Ponle nombre a la rutina").max(80),
  exercises: z.array(exerciseInput).min(1, "Agrega al menos un ejercicio").max(30),
  /** Días opcionales: 0 = lunes … 6 = domingo. */
  weekdays: z
    .array(z.number().int().min(0).max(6))
    .max(7)
    .default([])
    .transform((days) => [...new Set(days)].sort((a, b) => a - b)),
});
export type RoutineInput = z.input<typeof routineSchema>;

export const routineWorkoutSchema = z.object({
  date: isoDate,
  routineId: z.string().uuid(),
  durationMinutes: z.coerce.number().int().min(1, "Indica la duración").max(1440),
  intensity: z.enum(INTENSITIES),
  caloriesBurned: optionalInt(10000),
  details: optionalText(1000),
  exercises: z
    .array(exerciseInput.extend({ routineExerciseId: z.string().uuid().nullable() }).omit({ id: true }))
    .min(1)
    .max(30),
});
export type RoutineWorkoutInput = z.input<typeof routineWorkoutSchema>;
