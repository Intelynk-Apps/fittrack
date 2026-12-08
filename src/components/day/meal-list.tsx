"use client";

import { X } from "lucide-react";
import { useTransition } from "react";
import { deleteMeal, toggleMealOffPlan } from "@/lib/data/mutations";
import { isMealCategory, MEAL_CATEGORY_LABEL } from "@/lib/domain/constants";
import { toast } from "../toast";

interface Meal { id: string; name: string; category: string; calories: number; isOffPlan: boolean }

export function MealList({ meals }: { meals: Meal[] }) {
  const [pending, startTransition] = useTransition();
  if (!meals.length) return <p className="text-sm text-muted">Nada registrado todavía. Usa un frecuente o busca un alimento arriba.</p>;
  return (
    <ul className="-my-1 divide-y divide-line">
      {meals.map((m) => (
        <li key={m.id} className="flex items-center gap-3 py-2.5">
          <div className="min-w-0 flex-1">
            <div className="leading-snug font-medium break-words text-ink">{m.name}</div>
            <div className="text-xs text-faint">{isMealCategory(m.category) ? MEAL_CATEGORY_LABEL[m.category] : m.category}</div>
          </div>
          <button
            type="button"
            disabled={pending}
            title="Tocar para cambiar si cuenta como ruptura"
            aria-pressed={m.isOffPlan}
            onClick={() => startTransition(async () => void (await toggleMealOffPlan(m.id)))}
            className={`inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-xs transition-colors ${
              m.isOffPlan ? "text-warn" : "text-faint hover:text-muted"
            }`}
          >
            {m.isOffPlan && <span className="h-1.5 w-1.5 rounded-full bg-warn" aria-hidden />}
            {m.isOffPlan ? "Fuera de plan" : "En plan"}
          </button>
          <span className="numeral w-16 text-right text-lg font-semibold text-ink">
            {m.calories}
            <span className="ml-0.5 font-sans text-[11px] font-normal text-muted">kcal</span>
          </span>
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
            className="-mr-1 flex h-8 w-8 items-center justify-center rounded-full text-faint/70 transition-colors hover:bg-bad-soft hover:text-bad"
          >
            <X size={16} strokeWidth={1.75} aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}
