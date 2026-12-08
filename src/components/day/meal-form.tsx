"use client";

import { useState } from "react";
import { addMeal } from "@/server/actions/meals";
import { MEAL_CATEGORIES, MEAL_CATEGORY_LABEL, PORTION_ESTIMATES, type MealCategory } from "@/lib/domain/constants";
import { ActionForm } from "../action-form";
import { buttonClass, inputClass } from "../ui";

/** Registro libre: nombre + calorías (con atajos de porción) + ¿fuera de plan? */
export function MealForm({ date, defaultCategory }: { date: string; defaultCategory: MealCategory }) {
  const [calories, setCalories] = useState("");
  return (
    <ActionForm action={addMeal} onSuccess={() => setCalories("")} className="space-y-3">
      {(pending) => (
        <>
          <input type="hidden" name="date" value={date} />
          <input name="name" required placeholder="¿Qué comiste o bebiste?" className={inputClass} autoComplete="off" />
          <div className="flex flex-wrap gap-2">
            {PORTION_ESTIMATES.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setCalories(String(p.calories))}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  calories === String(p.calories) ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-300 text-slate-600"
                }`}
              >
                {p.label} ~{p.calories}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="sr-only">Calorías aproximadas</span>
              <input
                name="calories"
                type="number"
                inputMode="numeric"
                min={0}
                required
                placeholder="kcal aprox."
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="sr-only">Categoría</span>
              <select name="category" defaultValue={defaultCategory} className={inputClass}>
                {MEAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{MEAL_CATEGORY_LABEL[c]}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isOffPlan" className="h-5 w-5 accent-orange-500" />
              Fuera del plan (cuenta como ruptura)
            </label>
            <button type="submit" disabled={pending} className={buttonClass}>
              {pending ? "Guardando…" : "Agregar"}
            </button>
          </div>
        </>
      )}
    </ActionForm>
  );
}
