import type { DietStatus } from "./constants";

/**
 * Reglas de rupturas ("off-plan"):
 * - Cada comida o bebida marcada fuera de plan cuenta como una ruptura.
 * - Un día marcado como "Rota" sin ninguna entrada fuera de plan cuenta como 1 ruptura
 *   (permite registrar la ruptura sin detallar qué se comió).
 * - El límite semanal es una recomendación: el sistema NUNCA bloquea el registro,
 *   solo cambia el estado visual.
 */

export interface DayRuptureInput {
  dietStatus: DietStatus | string;
  offPlanEntries: number;
}

export function rupturesForDay({ dietStatus, offPlanEntries }: DayRuptureInput): number {
  if (offPlanEntries > 0) return offPlanEntries;
  return dietStatus === "BROKEN" ? 1 : 0;
}

export type RuptureLevel = "OK" | "AT_LIMIT" | "EXCEEDED";

export function ruptureLevel(count: number, limit: number): RuptureLevel {
  if (count > limit) return "EXCEEDED";
  if (count === limit && count > 0) return "AT_LIMIT";
  return "OK";
}

export function ruptureMessage(count: number, limit: number): string {
  const level = ruptureLevel(count, limit);
  if (level === "EXCEEDED") {
    const extra = count - limit;
    return `${count} rupturas esta semana: ${extra} por encima de lo recomendado`;
  }
  if (level === "AT_LIMIT") return `Usaste ${count === 1 ? "tu ruptura" : "tus rupturas"} de la semana`;
  const left = limit - count;
  return left === 1 ? "Te queda 1 ruptura esta semana" : `Te quedan ${left} rupturas esta semana`;
}

/**
 * Estado del día tras agregar o borrar una entrada fuera de plan.
 * Agregar una entrada fuera de plan marca el día como roto; si se borra la última
 * y el día estaba roto, vuelve a "cumplida". Un estado elegido a mano en otros
 * casos se respeta.
 */
export function statusAfterOffPlanChange(current: DietStatus, offPlanEntriesAfter: number): DietStatus {
  if (offPlanEntriesAfter > 0) return "BROKEN";
  return current === "BROKEN" ? "ON_TRACK" : current;
}
