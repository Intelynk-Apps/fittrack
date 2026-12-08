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
            <div className="text-xs text-muted">{isMealCategory(m.category) ? MEAL_CATEGORY_LABEL[m.category] : m.category}</div>
          </div>
          <button
            type="button"
            disabled={pending}
            title="Tocar para cambiar si cuenta como ruptura"
            aria-pressed={m.isOffPlan}
            onClick={() => startTransition(async () => void (await toggleMealOffPlan(m.id)))}
            className={`rounded-full border px-2 py-0.5 text-xs font-medium transition-colors ${
              m.isOffPlan ? "border-warn/50 bg-warn-soft text-warn" : "border-line text-muted hover:border-line-strong"
            }`}
          >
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
            className="-mr-1 flex h-8 w-8 items-center justify-center rounded-full text-faint transition-colors hover:bg-bad-soft hover:text-bad"
          >
            <X size={16} strokeWidth={1.75} aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}
