"use client";

import { useTransition } from "react";
import { deleteMeal, toggleMealOffPlan } from "@/server/actions/meals";
import { isMealCategory, MEAL_CATEGORY_LABEL } from "@/lib/domain/constants";
import { toast } from "../toast";

interface Meal { id: string; name: string; category: string; calories: number; isOffPlan: boolean }

export function MealList({ meals }: { meals: Meal[] }) {
  const [pending, startTransition] = useTransition();
  if (!meals.length) return <p className="text-sm text-slate-500">Aún no hay comidas registradas este día.</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {meals.map((m) => (
        <li key={m.id} className="flex items-center gap-3 py-2">
          <div className="min-w-0 flex-1">
            <div className="font-medium leading-snug break-words">{m.name}</div>
            <div className="text-xs text-slate-500">
              {isMealCategory(m.category) ? MEAL_CATEGORY_LABEL[m.category] : m.category}
            </div>
          </div>
          <button
            type="button"
            disabled={pending}
            title="Cambiar si cuenta como ruptura"
            onClick={() => startTransition(async () => void (await toggleMealOffPlan(m.id)))}
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              m.isOffPlan ? "bg-orange-100 text-orange-800" : "bg-slate-100 text-slate-500"
            }`}
          >
            {m.isOffPlan ? "Fuera de plan" : "En plan"}
          </button>
          <span className="w-20 text-right text-sm tabular-nums">{m.calories} kcal</span>
          <button
            type="button"
            disabled={pending}
            aria-label={`Eliminar ${m.name}`}
            onClick={() =>
              startTransition(async () => {
                const r = await deleteMeal(m.id);
                if (r.ok && r.message) toast(r.message);
              })
            }
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}
