"use client";

import { useRef, useState, type FormEvent } from "react";
import { addMeal, createPreset } from "@/lib/data/mutations";
import { FoodSearchError, searchFoods } from "@/lib/data/openfoodfacts";
import { MEAL_CATEGORIES, MEAL_CATEGORY_LABEL, type MealCategory } from "@/lib/domain/constants";
import { displayFoodName, kcalFor, suggestedQuantities, type FoodFact } from "@/lib/domain/food-facts";
import { toast } from "../toast";
import { buttonClass, ghostButtonClass, inputClass } from "../ui";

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
          placeholder="Ej. avena quaker, coca cola o código de barras"
          className={inputClass}
          aria-label="Buscar alimento en Open Food Facts"
          autoComplete="off"
          enterKeyHint="search"
        />
        <button type="submit" disabled={loading} className={buttonClass}>{loading ? "…" : "Buscar"}</button>
      </form>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      {selected && (
        <SelectedFood key={selected.code} food={selected} date={date} defaultCategory={defaultCategory} onDone={() => setSelected(null)} />
      )}
      {!selected && results && (
        results.length === 0 ? (
          <p className="text-sm text-slate-500">Sin resultados con calorías. Prueba otro nombre o regístralo manualmente.</p>
        ) : (
          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200" aria-label="Resultados de Open Food Facts">
            {results.map((f) => (
              <li key={f.code}>
                <button type="button" onClick={() => setSelected(f)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50">
                  {f.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.imageUrl} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-lg bg-slate-100 object-contain" />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100" aria-hidden>🍽️</span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm font-medium leading-snug">{displayFoodName(f)}</span>
                    <span className="text-xs text-slate-500">
                      {f.kcalPer100} kcal / 100 {f.unit}
                      {f.servingQuantity ? ` · porción ${f.servingLabel ?? `${f.servingQuantity} ${f.unit}`} ≈ ${kcalFor(f.servingQuantity, f.kcalPer100)} kcal` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )
      )}
      <p className="text-xs text-slate-400">
        Datos de{" "}
        <a href="https://mx.openfoodfacts.org" target="_blank" rel="noreferrer" className="underline">Open Food Facts</a>{" "}
        (base abierta y colaborativa, ODbL).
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
  const name = `${displayFoodName(food)} · ${Number(qty) || 0} ${food.unit}`.slice(0, 120);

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
    <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-semibold leading-snug">{displayFoodName(food)}</div>
          <div className="text-xs text-slate-500">
            {food.kcalPer100} kcal por 100 {food.unit} ·{" "}
            <a href={food.url} target="_blank" rel="noreferrer" className="underline">ver en Open Food Facts</a>
          </div>
        </div>
        <button type="button" onClick={onDone} className="text-sm text-slate-500 hover:underline">Cambiar</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {quantities.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => setQty(String(q))}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              Number(qty) === q ? "border-emerald-500 bg-white text-emerald-800" : "border-slate-300 text-slate-600"
            }`}
          >
            {q} {food.unit}{food.servingQuantity && Math.round(food.servingQuantity) === q ? " (porción)" : ""}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="block text-sm">
          <span className="text-slate-600">Cantidad ({food.unit})</span>
          <input type="number" inputMode="decimal" min={1} value={qty} onChange={(e) => setQty(e.target.value)} className={inputClass} />
        </label>
        <label className="block text-sm">
          <span className="text-slate-600">Comida</span>
          <select value={category} onChange={(e) => setCategory(e.target.value as MealCategory)} className={inputClass}>
            {MEAL_CATEGORIES.map((c) => <option key={c} value={c}>{MEAL_CATEGORY_LABEL[c]}</option>)}
          </select>
        </label>
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-bold tabular-nums">{kcal} kcal</span>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={offPlan} onChange={(e) => setOffPlan(e.target.checked)} className="h-5 w-5 accent-orange-500" />
          Fuera del plan
        </label>
      </div>
      <div className="flex justify-between gap-2">
        <button type="button" onClick={saveAsPreset} className={ghostButtonClass}>☆ Guardar como frecuente</button>
        <button type="button" onClick={add} disabled={pending} className={buttonClass}>{pending ? "Guardando…" : "Agregar"}</button>
      </div>
    </div>
  );
}
