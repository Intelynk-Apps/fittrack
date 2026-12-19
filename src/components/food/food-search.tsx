"use client";

import { ExternalLink, Star, Utensils } from "lucide-react";
import { useRef, useState } from "react";
import { addMeal, createPreset } from "@/lib/data/mutations";
import { FoodSearchError, searchFoods } from "@/lib/data/openfoodfacts";
import { MEAL_CATEGORIES, MEAL_CATEGORY_LABEL, type MealCategory } from "@/lib/domain/constants";
import { displayFoodName, kcalFor, suggestedQuantities, type FoodFact } from "@/lib/domain/food-facts";
import { toast } from "../toast";
import { buttonClass, choiceClass, ghostButtonClass, inputClass } from "../ui";

/** Búsqueda en Open Food Facts: estado y una función para lanzarla. */
export function useFoodSearch() {
  const [results, setResults] = useState<FoodFact[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  async function run(raw: string) {
    const q = raw.trim();
    if (q.length < 2) return setError("Escribe al menos 2 letras o un código de barras");
    abort.current?.abort();
    abort.current = new AbortController();
    setLoading(true);
    setError(null);
    try {
      setResults(await searchFoods(q, abort.current.signal));
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError(err instanceof FoodSearchError ? err.message : "No se pudo buscar. Intenta de nuevo");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    abort.current?.abort();
    setResults(null);
    setError(null);
    setLoading(false);
  }

  return { results, loading, error, run, reset };
}

/** Lista de resultados de Open Food Facts. */
export function FoodResults({ results, onPick }: { results: FoodFact[]; onPick: (f: FoodFact) => void }) {
  if (!results.length) return <p className="py-2 text-sm text-muted">Sin resultados con calorías. Prueba otro nombre o regístralo «A mano».</p>;
  return (
    <ul className="divide-y divide-line" aria-label="Resultados de Open Food Facts">
      {results.map((f) => (
        <li key={f.code}>
          <button type="button" onClick={() => onPick(f)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left transition-colors hover:bg-sunken">
            {f.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={f.imageUrl} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain" />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sunken text-faint" aria-hidden>
                <Utensils size={18} strokeWidth={1.5} />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 text-sm leading-snug font-semibold text-ink">{displayFoodName(f)}</span>
              <span className="text-xs text-muted">
                {f.kcalPer100} kcal por 100 {f.unit}
                {f.servingQuantity ? `; porción: ${kcalFor(f.servingQuantity, f.kcalPer100)} kcal` : ""}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function OffCredit() {
  return (
    <p className="text-xs text-muted">
      Datos de{" "}
      <a href="https://mx.openfoodfacts.org" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-gold-ink">Open Food Facts</a>, base abierta y colaborativa (ODbL).
    </p>
  );
}

export function SelectedFood({ food, date, defaultCategory, onDone, onBack }: {
  food: FoodFact; date: string; defaultCategory: MealCategory; onDone: () => void; onBack: () => void;
}) {
  const quantities = suggestedQuantities(food);
  const [qty, setQty] = useState(String(food.servingQuantity ? Math.round(food.servingQuantity) : 100));
  const [category, setCategory] = useState<MealCategory>(defaultCategory);
  const [offPlan, setOffPlan] = useState(false);
  const [pending, setPending] = useState(false);
  const kcal = kcalFor(Number(qty), food.kcalPer100);
  const name = `${displayFoodName(food)}, ${Number(qty) || 0} ${food.unit}`.slice(0, 120);

  async function add() {
    if (!(Number(qty) > 0)) return toast("Indica la cantidad", "error");
    setPending(true);
    const fd = new FormData();
    fd.set("date", date);
    fd.set("name", name);
    fd.set("calories", String(kcal));
    fd.set("category", category);
    if (offPlan) fd.set("isOffPlan", "on");
    const r = await addMeal(fd);
    setPending(false);
    toast(r.ok ? (r.message ?? "Registrado") : r.error, r.ok ? "ok" : "error");
    if (r.ok) onDone();
  }

  async function saveAsPreset() {
    const fd = new FormData();
    fd.set("name", name.slice(0, 80));
    fd.set("calories", String(kcal));
    if (offPlan) fd.set("isOffPlan", "on");
    fd.set("icon", "🛒");
    const r = await createPreset(fd);
    toast(r.ok ? "Guardado en tus alimentos frecuentes" : r.error, r.ok ? "ok" : "error");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="leading-snug font-semibold text-ink">{displayFoodName(food)}</div>
          <div className="text-xs text-muted">
            {food.kcalPer100} kcal por 100 {food.unit}.{" "}
            <a href={food.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 underline underline-offset-2 hover:text-gold-ink">
              Ver ficha<ExternalLink size={11} aria-hidden />
            </a>
          </div>
        </div>
        <button type="button" onClick={onBack} className="-my-2 min-h-11 shrink-0 px-1 text-sm font-semibold text-gold-ink hover:underline">Cambiar</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {quantities.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => setQty(String(q))}
            className={choiceClass(Number(qty) === q)}
          >
            {q}&nbsp;{food.unit}{food.servingQuantity && Math.round(food.servingQuantity) === q ? ", porción" : ""}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="block text-sm">
          <span className="mb-1 block text-ink-soft">Cantidad en {food.unit}</span>
          <input type="number" inputMode="decimal" min={1} value={qty} onChange={(e) => setQty(e.target.value)} autoComplete="off" className={inputClass} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-ink-soft">Comida</span>
          <select value={category} onChange={(e) => setCategory(e.target.value as MealCategory)} className={inputClass}>
            {MEAL_CATEGORIES.map((c) => <option key={c} value={c}>{MEAL_CATEGORY_LABEL[c]}</option>)}
          </select>
        </label>
      </div>
      <div className="flex items-baseline justify-between">
        <span className="numeral text-[36px] leading-none font-extrabold text-ink">
          {kcal}
          <span className="ml-1 font-sans text-sm font-medium text-muted">kcal</span>
        </span>
        <label className="flex min-h-11 items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" checked={offPlan} onChange={(e) => setOffPlan(e.target.checked)} className="h-5 w-5 accent-warn" />
          Fuera de plan
        </label>
      </div>
      <div className="flex justify-between gap-2">
        <button type="button" onClick={saveAsPreset} className={ghostButtonClass}>
          <Star size={15} strokeWidth={1.75} aria-hidden />
          Guardar como frecuente
        </button>
        <button type="button" onClick={add} disabled={pending} className={buttonClass}>{pending ? "Guardando…" : "Agregar"}</button>
      </div>
    </div>
  );
}
