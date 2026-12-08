"use client";

import { ExternalLink, Search, Star, Utensils } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { addMeal, createPreset } from "@/lib/data/mutations";
import { FoodSearchError, searchFoods } from "@/lib/data/openfoodfacts";
import { MEAL_CATEGORIES, MEAL_CATEGORY_LABEL, type MealCategory } from "@/lib/domain/constants";
import { displayFoodName, kcalFor, suggestedQuantities, type FoodFact } from "@/lib/domain/food-facts";
import { toast } from "../toast";
import { buttonClass, choiceClass, ghostButtonClass, inputClass } from "../ui";

/** Buscar un alimento en Open Food Facts y registrarlo con sus kcal reales. */
export function FoodSearch({ date, defaultCategory }: { date: string; defaultCategory: MealCategory }) {
  const [results, setResults] = useState<FoodFact[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<FoodFact | null>(null);
  const abort = useRef<AbortController | null>(null);

  async function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    if (q.length < 2) return setError("Escribe al menos 2 letras o un código de barras");
    abort.current?.abort();
    abort.current = new AbortController();
    setLoading(true);
    setError(null);
    setSelected(null);
    try {
      const found = await searchFoods(q, abort.current.signal);
      setResults(found);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError(err instanceof FoodSearchError ? err.message : "No se pudo buscar. Intenta de nuevo");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <form onSubmit={onSearch} className="flex gap-2" role="search">
        <input
          name="q"
          type="search"
          placeholder="Avena, Coca-Cola o código de barras…"
          className={inputClass}
          aria-label="Buscar alimento en Open Food Facts"
          spellCheck={false}
          autoComplete="off"
          enterKeyHint="search"
        />
        <button type="submit" disabled={loading} className={`${buttonClass} px-3.5`} aria-label="Buscar">
          <Search size={18} strokeWidth={2} aria-hidden className={loading ? "animate-pulse" : ""} />
          <span className="hidden sm:inline">{loading ? "Buscando…" : "Buscar"}</span>
        </button>
      </form>
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      {selected && (
        <SelectedFood key={selected.code} food={selected} date={date} defaultCategory={defaultCategory} onDone={() => setSelected(null)} />
      )}
      {!selected && results && (
        results.length === 0 ? (
          <p className="text-sm text-muted">No hay resultados con calorías. Prueba con otro nombre o usa «Escribir a mano».</p>
        ) : (
          <ul className="max-h-96 divide-y divide-line overflow-y-auto overscroll-contain rounded-xl border border-line" aria-label="Resultados de Open Food Facts">
            {results.map((f) => (
              <li key={f.code}>
                <button type="button" onClick={() => setSelected(f)} className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-sunken">
                  {f.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.imageUrl} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain" />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sunken text-faint" aria-hidden>
                      <Utensils size={18} strokeWidth={1.5} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm leading-snug font-medium text-ink">{displayFoodName(f)}</span>
                    <span className="text-xs text-muted">
                      {f.kcalPer100} kcal por 100 {f.unit}
                      {f.servingQuantity ? `; porción de ${f.servingLabel ?? `${f.servingQuantity} ${f.unit}`}: ${kcalFor(f.servingQuantity, f.kcalPer100)} kcal` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )
      )}
      <p className="text-xs text-faint">
        Datos de{" "}
        <a href="https://mx.openfoodfacts.org" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-gold-ink">Open Food Facts</a>, base abierta y colaborativa (ODbL).
      </p>
    </div>
  );
}

function SelectedFood({ food, date, defaultCategory, onDone }: {
  food: FoodFact; date: string; defaultCategory: MealCategory; onDone: () => void;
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
    <div className="space-y-4 rounded-xl border border-gold/50 bg-gold-soft/60 p-4">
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
        <button type="button" onClick={onDone} className="shrink-0 text-sm font-medium text-gold-ink hover:underline">Cambiar</button>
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
        <span className="numeral text-[40px] leading-none font-bold text-ink">
          {kcal}
          <span className="ml-1 font-sans text-sm font-medium text-muted">kcal</span>
        </span>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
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
