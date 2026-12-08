import "server-only";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { isDietStatus } from "@/lib/domain/constants";
import type { ISODate } from "@/lib/domain/dates";
import { statusAfterOffPlanChange } from "@/lib/domain/ruptures";

/** Obtiene o crea el registro del día con el objetivo calórico por defecto. */
export async function ensureDailyLog(date: ISODate) {
  const existing = await prisma.dailyLog.findUnique({ where: { date } });
  if (existing) return existing;
  const settings = await prisma.settings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  return prisma.dailyLog.upsert({
    where: { date },
    update: {},
    create: { date, targetKcal: settings.defaultTargetKcal },
  });
}

/** Sincroniza el estado del día cuando cambian sus entradas fuera de plan. */
export async function syncDietStatus(dailyLogId: string) {
  const log = await prisma.dailyLog.findUnique({ where: { id: dailyLogId } });
  if (!log) return;
  const offPlan = await prisma.mealEntry.count({ where: { dailyLogId, isOffPlan: true } });
  const current = isDietStatus(log.dietStatus) ? log.dietStatus : "ON_TRACK";
  const next = statusAfterOffPlanChange(current, offPlan);
  if (next !== current) await prisma.dailyLog.update({ where: { id: dailyLogId }, data: { dietStatus: next } });
}

export function revalidateAll() {
  revalidatePath("/", "layout");
}
