"use client";

import { useState } from "react";
import { addMeal } from "@/lib/data/mutations";
import { MEAL_CATEGORIES, MEAL_CATEGORY_LABEL, PORTION_ESTIMATES, type MealCategory } from "@/lib/domain/constants";
import { ActionForm } from "../action-form";
import { buttonClass, choiceClass, inputClass } from "../ui";

/** Registro libre: nombre + calorías (con atajos de porción) + ¿fuera de plan? */
export function MealForm({ date, defaultCategory, onSaved }: { date: string; defaultCategory: MealCategory; onSaved?: () => void }) {
  const [calories, setCalories] = useState("");
  return (
    <ActionForm action={addMeal} onSuccess={() => {
      setCalories("");
      onSaved?.();
    }} className="space-y-3">
      {(pending) => (
        <>
          <input type="hidden" name="date" value={date} />
          <input name="name" required placeholder="¿Qué comiste o bebiste?…"
            aria-label="Qué comiste o bebiste" className={inputClass} autoComplete="off" />
          <div className="flex flex-wrap gap-2">
            {PORTION_ESTIMATES.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setCalories(String(p.calories))}
                className={choiceClass(calories === String(p.calories))}
              >
                {p.label}, {p.calories}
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
                placeholder="kcal aproximadas…"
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
            <label className="flex items-center gap-2 text-sm text-ink-soft">
              <input type="checkbox" name="isOffPlan" className="h-5 w-5 accent-warn" />
              Fuera de plan, cuenta como ruptura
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
