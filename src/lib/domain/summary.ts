import { sum, totals, type CalorieTotals } from "./calories";
import { isDietStatus, type DietStatus } from "./constants";
import { eachDay, weekRange, type DateRange, type ISODate } from "./dates";
import { ruptureLevel, rupturesForDay, type RuptureLevel } from "./ruptures";

/** Lo mínimo de un día que hace falta para resumir un periodo. */
export interface LogForSummary {
  date: ISODate;
  dietStatus: string;
  targetKcal: number;
  meals: Array<{ calories: number; isOffPlan: boolean }>;
  workouts: Array<{ durationMinutes: number; caloriesBurned: number | null }>;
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

export interface WeekSummary extends PeriodSummary {
  limit: number;
  level: RuptureLevel;
}

export function summarizeDay(log: LogForSummary | undefined, date: ISODate, defaultTarget: number): DaySummary {
  if (!log) {
    return {
      date, logged: false, dietStatus: null, consumed: 0, burned: 0,
      target: defaultTarget, ruptures: 0, workoutMinutes: 0, workoutCount: 0,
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
}

/** Resume un rango; `logs` puede traer días fuera del rango (se ignoran). */
export function summarizePeriod(range: DateRange, logs: LogForSummary[], defaultTarget: number): PeriodSummary {
  const byDate = new Map(logs.map((l) => [l.date, l]));
  const days = eachDay(range).map((date) => summarizeDay(byDate.get(date), date, defaultTarget));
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

export function summarizeWeek(date: ISODate, logs: LogForSummary[], defaultTarget: number, limit: number): WeekSummary {
  const summary = summarizePeriod(weekRange(date), logs, defaultTarget);
  return { ...summary, limit, level: ruptureLevel(summary.ruptures, limit) };
}

/** Semanas completas (lunes-domingo) que tocan el rango. */
export function weeksTouching(range: DateRange): ISODate[] {
  const starts: ISODate[] = [];
  for (const d of eachDay(range)) {
    const s = weekRange(d).start;
    if (!starts.includes(s)) starts.push(s);
  }
  return starts;
}
