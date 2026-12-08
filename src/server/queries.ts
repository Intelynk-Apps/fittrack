import "server-only";
import { prisma } from "@/lib/db";
import { isDietStatus, type DietStatus } from "@/lib/domain/constants";
import { sum, totals, type CalorieTotals } from "@/lib/domain/calories";
import { eachDay, monthRange, weekRange, type DateRange, type ISODate } from "@/lib/domain/dates";
import { ruptureLevel, rupturesForDay, type RuptureLevel } from "@/lib/domain/ruptures";

export async function getSettings() {
  return prisma.settings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}

export async function getDay(date: ISODate) {
  const [log, settings] = await Promise.all([
    prisma.dailyLog.findUnique({
      where: { date },
      include: {
        meals: { orderBy: { createdAt: "asc" } },
        workouts: { orderBy: { createdAt: "asc" } },
      },
    }),
    getSettings(),
  ]);
  const meals = log?.meals ?? [];
  const workouts = log?.workouts ?? [];
  const dietStatus: DietStatus = isDietStatus(log?.dietStatus) ? log.dietStatus : "ON_TRACK";
  return {
    date,
    exists: Boolean(log),
    dietStatus,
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

export interface DaySummary {
  date: ISODate;
  logged: boolean;
  dietStatus: DietStatus | null;
  consumed: number;
  burned: number;
  target: number;
  ruptures: number;
  workoutMinutes: number;
  workoutCount: number;
}

export interface PeriodSummary {
  range: DateRange;
  days: DaySummary[];
  calories: CalorieTotals;
  ruptures: number;
  workoutMinutes: number;
  workoutCount: number;
  daysOnTrack: number;
  daysPartial: number;
  daysBroken: number;
}

export async function getPeriodSummary(range: DateRange): Promise<PeriodSummary> {
  const [logs, settings] = await Promise.all([
    prisma.dailyLog.findMany({
      // las fechas YYYY-MM-DD se comparan correctamente como texto
      where: { date: { gte: range.start, lte: range.end } },
      include: {
        meals: { select: { calories: true, isOffPlan: true } },
        workouts: { select: { durationMinutes: true, caloriesBurned: true } },
      },
    }),
    getSettings(),
  ]);
  const byDate = new Map(logs.map((l) => [l.date, l]));

  const days: DaySummary[] = eachDay(range).map((date) => {
    const log = byDate.get(date);
    if (!log) {
      return {
        date, logged: false, dietStatus: null, consumed: 0, burned: 0,
        target: settings.defaultTargetKcal, ruptures: 0, workoutMinutes: 0, workoutCount: 0,
      };
    }
    const dietStatus = isDietStatus(log.dietStatus) ? log.dietStatus : "ON_TRACK";
    return {
      date,
      logged: true,
      dietStatus,
      consumed: sum(log.meals.map((m) => m.calories)),
      burned: sum(log.workouts.map((w) => w.caloriesBurned)),
      target: log.targetKcal,
      ruptures: rupturesForDay({ dietStatus, offPlanEntries: log.meals.filter((m) => m.isOffPlan).length }),
      workoutMinutes: sum(log.workouts.map((w) => w.durationMinutes)),
      workoutCount: log.workouts.length,
    };
  });

  return {
    range,
    days,
    calories: totals(days),
    ruptures: sum(days.map((d) => d.ruptures)),
    workoutMinutes: sum(days.map((d) => d.workoutMinutes)),
    workoutCount: sum(days.map((d) => d.workoutCount)),
    daysOnTrack: days.filter((d) => d.dietStatus === "ON_TRACK").length,
    daysPartial: days.filter((d) => d.dietStatus === "PARTIAL").length,
    daysBroken: days.filter((d) => d.dietStatus === "BROKEN").length,
  };
}

export async function getWeekSummary(date: ISODate) {
  const [summary, settings] = await Promise.all([getPeriodSummary(weekRange(date)), getSettings()]);
  const limit = settings.weeklyOffPlanLimit;
  return { ...summary, limit, level: ruptureLevel(summary.ruptures, limit) as RuptureLevel };
}

export async function getMonthSummary(date: ISODate) {
  const range = monthRange(date);
  const summary = await getPeriodSummary(range);
  // semanas (lunes-domingo) que tocan el mes, con sus totales completos
  const weekStarts: ISODate[] = [];
  for (const d of summary.days) {
    const start = weekRange(d.date).start;
    if (!weekStarts.includes(start)) weekStarts.push(start);
  }
  const weeks = await Promise.all(weekStarts.map((s) => getWeekSummary(s)));
  return { ...summary, weeks };
}

export async function listPresets() {
  return prisma.foodPreset.findMany({ orderBy: [{ isOffPlan: "asc" }, { name: "asc" }] });
}

/** Rutinas recientes (sin repetir) para registrar con un toque. */
export async function recentRoutines(limit = 6) {
  const rows = await prisma.workoutEntry.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { routineName: true, durationMinutes: true, intensity: true, caloriesBurned: true, details: true },
  });
  const seen = new Set<string>();
  const out: typeof rows = [];
  for (const r of rows) {
    const key = r.routineName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
    if (out.length >= limit) break;
  }
  return out;
}
