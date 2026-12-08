"use server";

import { prisma } from "@/lib/db";
import { firstError, workoutSchema, type ActionResult } from "@/lib/validation";
import { ensureDailyLog, revalidateAll } from "./shared";

export async function addWorkout(formData: FormData): Promise<ActionResult> {
  const parsed = workoutSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { date, ...workout } = parsed.data;
  const log = await ensureDailyLog(date);
  await prisma.workoutEntry.create({ data: { ...workout, dailyLogId: log.id } });
  revalidateAll();
  return { ok: true, message: `${workout.routineName}: ${workout.durationMinutes} min registrados` };
}

export async function deleteWorkout(id: string): Promise<ActionResult> {
  await prisma.workoutEntry.deleteMany({ where: { id } });
  revalidateAll();
  return { ok: true, message: "Sesión eliminada" };
}
