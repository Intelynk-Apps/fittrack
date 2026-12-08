"use server";

import { prisma } from "@/lib/db";
import { currentHour } from "@/lib/config";
import { categoryForHour } from "@/lib/domain/calories";
import { isMealCategory } from "@/lib/domain/constants";
import { firstError, mealSchema, presetMealSchema, type ActionResult } from "@/lib/validation";
import { ensureDailyLog, revalidateAll, syncDietStatus } from "./shared";

export async function addMeal(formData: FormData): Promise<ActionResult> {
  const parsed = mealSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { date, ...meal } = parsed.data;
  const log = await ensureDailyLog(date);
  await prisma.mealEntry.create({ data: { ...meal, dailyLogId: log.id } });
  if (meal.isOffPlan) await syncDietStatus(log.id);
  revalidateAll();
  return { ok: true, message: `${meal.name} registrado` };
}

/** Un toque: registra un alimento frecuente. */
export async function addMealFromPreset(formData: FormData): Promise<ActionResult> {
  const parsed = presetMealSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { date, presetId } = parsed.data;
  const preset = await prisma.foodPreset.findUnique({ where: { id: presetId } });
  if (!preset) return { ok: false, error: "Ese alimento ya no existe" };
  const category =
    parsed.data.category ?? (isMealCategory(preset.category) ? preset.category : categoryForHour(currentHour()));
  const log = await ensureDailyLog(date);
  await prisma.mealEntry.create({
    data: {
      dailyLogId: log.id,
      name: preset.name,
      calories: preset.calories,
      isOffPlan: preset.isOffPlan,
      category,
    },
  });
  if (preset.isOffPlan) await syncDietStatus(log.id);
  revalidateAll();
  return { ok: true, message: `${preset.icon} ${preset.name} registrado` };
}

export async function deleteMeal(id: string): Promise<ActionResult> {
  const meal = await prisma.mealEntry.findUnique({ where: { id } });
  if (!meal) return { ok: true };
  await prisma.mealEntry.delete({ where: { id } });
  if (meal.isOffPlan) await syncDietStatus(meal.dailyLogId);
  revalidateAll();
  return { ok: true, message: "Entrada eliminada" };
}

export async function toggleMealOffPlan(id: string): Promise<ActionResult> {
  const meal = await prisma.mealEntry.findUnique({ where: { id } });
  if (!meal) return { ok: false, error: "La entrada ya no existe" };
  await prisma.mealEntry.update({ where: { id }, data: { isOffPlan: !meal.isOffPlan } });
  await syncDietStatus(meal.dailyLogId);
  revalidateAll();
  return { ok: true };
}
