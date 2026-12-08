/**
 * Datos de Open Food Facts → valores que usa la app. Las kcal se calculan a
 * partir de la energía por 100 g/ml; si solo viene en kJ se convierte.
 */

export interface FoodFact {
  code: string;
  name: string;
  brand: string | null;
  kcalPer100: number;
  /** "ml" para bebidas, "g" para lo demás */
  unit: "g" | "ml";
  servingQuantity: number | null;
  servingLabel: string | null;
  imageUrl: string | null;
  url: string;
}

type Raw = Record<string, unknown>;

const KJ_PER_KCAL = 4.184;

function num(v: unknown): number | null {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

function text(v: unknown): string | null {
  if (Array.isArray(v)) v = v[0];
  if (typeof v !== "string") return null;
  const t = v.replace(/^[a-z]{2}:/, "").trim(); // tags tipo "xx:Coca-Cola"
  return t ? t : null;
}

export function kcalPer100(nutriments: Raw | undefined): number | null {
  if (!nutriments) return null;
  const kcal = num(nutriments["energy-kcal_100g"]);
  if (kcal !== null && kcal >= 0) return Math.round(kcal * 10) / 10;
  const kj = num(nutriments["energy-kj_100g"]) ?? num(nutriments["energy_100g"]);
  if (kj !== null && kj >= 0) return Math.round((kj / KJ_PER_KCAL) * 10) / 10;
  return null;
}

/** Convierte un producto crudo; devuelve null si no trae nombre o kcal. */
/** Solo imágenes https del propio Open Food Facts (los datos vienen de una base abierta). */
export function safeImageUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /(^|\.)openfoodfacts\.org$/.test(u.hostname) ? u.toString() : null;
  } catch {
    return null;
  }
}

export function parseFoodFact(raw: Raw): FoodFact | null {
  const code = text(raw.code);
  const name = text(raw.product_name_es) ?? text(raw.product_name);
  const kcal = kcalPer100(raw.nutriments as Raw | undefined);
  if (!code || !name || kcal === null) return null;
  const servingLabel = text(raw.serving_size);
  const servingQuantity = num(raw.serving_quantity);
  const unit = /ml\b|\d\s*l\b|\blts?\b|\blitros?\b/i.test(servingLabel ?? "") || raw.nutrition_data_per === "100ml" ? "ml" : "g";
  return {
    code,
    name,
    brand: text(raw.brands),
    kcalPer100: kcal,
    unit,
    servingQuantity: servingQuantity && servingQuantity > 0 ? servingQuantity : null,
    servingLabel,
    imageUrl: safeImageUrl(text(raw.image_front_small_url)),
    url: `https://mx.openfoodfacts.org/producto/${code}`,
  };
}

/** kcal para una cantidad en g/ml, redondeadas. */
export function kcalFor(quantity: number, per100: number): number {
  if (!(quantity > 0) || !(per100 >= 0)) return 0;
  return Math.round((quantity * per100) / 100);
}

/** Cantidades sugeridas: porción del envase, 100 y medias porciones comunes. */
export function suggestedQuantities(food: Pick<FoodFact, "servingQuantity" | "unit">): number[] {
  const base = food.unit === "ml" ? [250, 355, 600] : [30, 50, 100, 150];
  const all = food.servingQuantity ? [food.servingQuantity, ...base] : base;
  return [...new Set(all.map((n) => Math.round(n)))].sort((a, b) => a - b).slice(0, 5);
}

/** Quita la sintaxis de consulta (Lucene) para que el texto del usuario sea solo texto. */
export function sanitizeQuery(q: string): string {
  return q.replace(/[+\-&|!(){}[\]^"~*?:\\/<>=]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

export function isBarcode(q: string): boolean {
  return /^\d{8,14}$/.test(q.trim());
}

export function displayFoodName(f: Pick<FoodFact, "name" | "brand">): string {
  return f.brand && !f.name.toLowerCase().includes(f.brand.toLowerCase()) ? `${f.name} (${f.brand})` : f.name;
}
