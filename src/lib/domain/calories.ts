import type { MealCategory } from "./constants";

export interface CalorieDay {
  consumed: number;
  burned: number;
  target: number;
}

export function sum(values: Array<number | null | undefined>): number {
  return values.reduce<number>((acc, v) => acc + (v ?? 0), 0);
}

export interface CalorieTotals {
  consumed: number;
  burned: number;
  target: number;
  /** consumido − objetivo (positivo = exceso) */
  balance: number;
  /** promedio diario sobre los días con algún registro */
  avgConsumed: number;
  daysLogged: number;
}

export function totals(days: CalorieDay[]): CalorieTotals {
  const logged = days.filter((d) => d.consumed > 0 || d.burned > 0);
  const consumed = sum(days.map((d) => d.consumed));
  const target = sum(logged.map((d) => d.target));
  return {
    consumed,
    burned: sum(days.map((d) => d.burned)),
    target,
    balance: consumed - target,
    avgConsumed: logged.length ? Math.round(consumed / logged.length) : 0,
    daysLogged: logged.length,
  };
}

/** Porcentaje del objetivo consumido (0-∞), redondeado. */
export function progressPct(consumed: number, target: number): number {
  if (target <= 0) return 0;
  return Math.round((consumed / target) * 100);
}

/** Categoría sugerida según la hora, para no tener que elegirla. */
export function categoryForHour(hour: number): MealCategory {
  if (hour >= 5 && hour < 11) return "BREAKFAST";
  if (hour >= 11 && hour < 13) return "SNACK";
  if (hour >= 13 && hour < 17) return "LUNCH";
  if (hour >= 17 && hour < 19) return "SNACK";
  if (hour >= 19 && hour < 23) return "DINNER";
  return "SNACK";
}

export function formatKcal(n: number): string {
  return `${new Intl.NumberFormat("es-MX").format(Math.round(n))} kcal`;
}
