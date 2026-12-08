export const DIET_STATUSES = ["ON_TRACK", "PARTIAL", "BROKEN"] as const;
export type DietStatus = (typeof DIET_STATUSES)[number];

export const MEAL_CATEGORIES = ["BREAKFAST", "LUNCH", "DINNER", "SNACK", "DRINK"] as const;
export type MealCategory = (typeof MEAL_CATEGORIES)[number];

export const INTENSITIES = ["LOW", "MODERATE", "HIGH"] as const;
export type Intensity = (typeof INTENSITIES)[number];

export const DIET_STATUS_LABEL: Record<DietStatus, string> = {
  ON_TRACK: "Dieta cumplida",
  PARTIAL: "Parcial",
  BROKEN: "Rota",
};

export const MEAL_CATEGORY_LABEL: Record<MealCategory, string> = {
  BREAKFAST: "Desayuno",
  LUNCH: "Comida",
  DINNER: "Cena",
  SNACK: "Colación",
  DRINK: "Bebida",
};

export const INTENSITY_LABEL: Record<Intensity, string> = {
  LOW: "Baja",
  MODERATE: "Moderada",
  HIGH: "Alta",
};

/** Atajos de estimación: priorizan velocidad sobre precisión. */
export const PORTION_ESTIMATES = [
  { label: "Ligera", calories: 300 },
  { label: "Normal", calories: 600 },
  { label: "Abundante", calories: 900 },
  { label: "Excesiva", calories: 1300 },
] as const;

export function isDietStatus(v: unknown): v is DietStatus {
  return typeof v === "string" && (DIET_STATUSES as readonly string[]).includes(v);
}
export function isMealCategory(v: unknown): v is MealCategory {
  return typeof v === "string" && (MEAL_CATEGORIES as readonly string[]).includes(v);
}
export function isIntensity(v: unknown): v is Intensity {
  return typeof v === "string" && (INTENSITIES as readonly string[]).includes(v);
}
