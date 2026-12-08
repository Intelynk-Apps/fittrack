import type { ISODate } from "./dates";

/** Un ejercicio tal como se registró en una sesión. */
export interface ExerciseLog {
  date: ISODate;
  /** id del ejercicio de la rutina; si se borró, se agrupa por nombre */
  exerciseId: string | null;
  name: string;
  sets: number;
  reps: number;
  weightKg: number;
}

export interface ExerciseTemplate {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weightKg: number;
}

export interface ProgressPoint {
  date: ISODate;
  sets: number;
  reps: number;
  weightKg: number;
  volume: number;
}

export interface ExerciseProgress {
  key: string;
  name: string;
  points: ProgressPoint[];
  first: ProgressPoint;
  last: ProgressPoint;
  bestWeightKg: number;
  weightChangeKg: number;
  repsChange: number;
}

/** Volumen = series × repeticiones × peso (kg). */
export function volume(sets: number, reps: number, weightKg: number): number {
  return Math.round(sets * reps * weightKg * 10) / 10;
}

const keyOf = (l: Pick<ExerciseLog, "exerciseId" | "name">) => l.exerciseId ?? `name:${l.name.trim().toLowerCase()}`;

/**
 * Agrupa los registros por ejercicio y los ordena por fecha. Si un ejercicio
 * se hizo dos veces el mismo día, se queda la sesión de mayor peso.
 */
export function exerciseProgress(logs: ExerciseLog[]): ExerciseProgress[] {
  const groups = new Map<string, { name: string; byDate: Map<ISODate, ProgressPoint> }>();
  for (const l of logs) {
    const key = keyOf(l);
    const g = groups.get(key) ?? { name: l.name, byDate: new Map() };
    const point = { date: l.date, sets: l.sets, reps: l.reps, weightKg: l.weightKg, volume: volume(l.sets, l.reps, l.weightKg) };
    const prev = g.byDate.get(l.date);
    if (!prev || point.weightKg > prev.weightKg || (point.weightKg === prev.weightKg && point.volume > prev.volume)) {
      g.byDate.set(l.date, point);
    }
    g.name = l.name;
    groups.set(key, g);
  }
  return [...groups.entries()].map(([key, g]) => {
    const points = [...g.byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
    const first = points[0];
    const last = points[points.length - 1];
    return {
      key,
      name: g.name,
      points,
      first,
      last,
      bestWeightKg: Math.max(...points.map((p) => p.weightKg)),
      weightChangeKg: Math.round((last.weightKg - first.weightKg) * 100) / 100,
      repsChange: last.reps - first.reps,
    };
  });
}

/**
 * Valores con los que se precarga la rutina: los de la última vez que se hizo
 * cada ejercicio; si nunca se ha hecho, los de la plantilla.
 */
export function prefillFromLast(
  template: ExerciseTemplate[],
  lastLogs: Array<Pick<ExerciseLog, "exerciseId" | "sets" | "reps" | "weightKg" | "date">>,
): Array<ExerciseTemplate & { lastDate: ISODate | null }> {
  const latest = new Map<string, (typeof lastLogs)[number]>();
  for (const l of lastLogs) {
    if (!l.exerciseId) continue;
    const prev = latest.get(l.exerciseId);
    if (!prev || l.date > prev.date || (l.date === prev.date && l.weightKg > prev.weightKg)) latest.set(l.exerciseId, l);
  }
  return template.map((t) => {
    const l = latest.get(t.id);
    return l
      ? { ...t, sets: l.sets, reps: l.reps, weightKg: l.weightKg, lastDate: l.date }
      : { ...t, lastDate: null };
  });
}

/** Paso de peso para los botones + / −: 2.5 kg, o 1 kg en pesos ligeros. */
export function weightStep(weightKg: number): number {
  return weightKg < 10 ? 1 : 2.5;
}
