import type { PlanMeal } from "./diet-plan";

/** Nombre con el que se registra una comida del plan: "Desayuno: avena, plátano". */
export function planEntryName(meal: PlanMeal): string {
  return `${meal.name}: ${meal.items.join(", ")}`.slice(0, 120);
}

/** ¿Esta comida registrada corresponde a esa comida del plan? */
export function isPlanEntryFor(entryName: string, meal: PlanMeal): boolean {
  return entryName.startsWith(`${meal.name}:`);
}

/** La primera comida registrada del día que corresponde a la comida del plan. */
export function findPlanEntry<T extends { name: string }>(entries: T[], meal: PlanMeal): T | undefined {
  return entries.find((e) => isPlanEntryFor(e.name, meal));
}
