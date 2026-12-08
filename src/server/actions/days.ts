"use server";

import { prisma } from "@/lib/db";
import { dayNotesSchema, dayStatusSchema, firstError, type ActionResult } from "@/lib/validation";
import { ensureDailyLog, revalidateAll } from "./shared";

/** Marca el día como cumplido, parcial o roto. Nunca se bloquea. */
export async function setDietStatus(formData: FormData): Promise<ActionResult> {
  const parsed = dayStatusSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const log = await ensureDailyLog(parsed.data.date);
  await prisma.dailyLog.update({ where: { id: log.id }, data: { dietStatus: parsed.data.dietStatus } });
  revalidateAll();
  return { ok: true };
}

export async function updateDayDetails(formData: FormData): Promise<ActionResult> {
  const parsed = dayNotesSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const log = await ensureDailyLog(parsed.data.date);
  await prisma.dailyLog.update({
    where: { id: log.id },
    data: { notes: parsed.data.notes, targetKcal: parsed.data.targetKcal },
  });
  revalidateAll();
  return { ok: true, message: "Día actualizado" };
}
