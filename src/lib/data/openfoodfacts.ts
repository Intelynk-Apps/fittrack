import { isBarcode, parseFoodFact, sanitizeQuery, type FoodFact } from "../domain/food-facts";

/**
 * Open Food Facts (base de datos abierta de alimentos).
 * - Búsqueda por nombre: buscador oficial search.openfoodfacts.org, priorizando
 *   productos vendidos en México. (La búsqueda por texto de mx.openfoodfacts.org
 *   ya no está disponible para apps.)
 * - Código de barras: mx.openfoodfacts.org.
 */

const SEARCH_URL = "https://search.openfoodfacts.org/search";
const PRODUCT_URL = "https://mx.openfoodfacts.org/api/v2/product";
const FIELDS = [
  "code", "product_name", "product_name_es", "brands", "nutriments", "nutrition_data_per",
  "serving_size", "serving_quantity", "image_front_small_url",
].join(",");

export class FoodSearchError extends Error {}

async function getJson(url: string, signal?: AbortSignal): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new FoodSearchError("No hay conexión con Open Food Facts");
  }
  if (res.status === 404) return {};
  if (res.status === 429 || res.status === 503) throw new FoodSearchError("Open Food Facts está ocupado. Intenta en un minuto");
  if (!res.ok) throw new FoodSearchError("Open Food Facts no respondió. Intenta de nuevo");
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    throw new FoodSearchError("Respuesta inválida de Open Food Facts");
  }
}

async function search(q: string, mexicoOnly: boolean, signal?: AbortSignal): Promise<FoodFact[]> {
  const filters = ["nutriments.energy-kcal_100g:>=0", mexicoOnly ? 'countries:"en:mexico"' : ""].filter(Boolean).join(" ");
  const params = new URLSearchParams({ q: `${q} ${filters}`, langs: "es", page_size: "20", fields: FIELDS });
  const data = await getJson(`${SEARCH_URL}?${params}`, signal);
  const hits = Array.isArray(data.hits) ? (data.hits as Record<string, unknown>[]) : [];
  return hits.map(parseFoodFact).filter((f): f is FoodFact => f !== null);
}

export async function lookupBarcode(code: string, signal?: AbortSignal): Promise<FoodFact | null> {
  const data = await getJson(`${PRODUCT_URL}/${encodeURIComponent(code)}.json?fields=${FIELDS}`, signal);
  const product = data.product as Record<string, unknown> | undefined;
  return product ? parseFoodFact({ ...product, code: product.code ?? code }) : null;
}

/** Busca por nombre o código de barras. Primero México; completa con resultados globales. */
export async function searchFoods(raw: string, signal?: AbortSignal): Promise<FoodFact[]> {
  const q = raw.trim();
  if (isBarcode(q)) {
    const one = await lookupBarcode(q, signal);
    return one ? [one] : [];
  }
  const clean = sanitizeQuery(q);
  if (clean.length < 2) return [];
  const mx = await search(clean, true, signal);
  if (mx.length >= 8) return mx;
  const world = await search(clean, false, signal);
  const seen = new Set(mx.map((f) => f.code));
  return [...mx, ...world.filter((f) => !seen.has(f.code))].slice(0, 20);
}
