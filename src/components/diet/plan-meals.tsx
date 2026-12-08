import type { PlanMeal } from "@/lib/domain/diet-plan";

/** Lista de comidas de un día del plan. */
export function PlanMeals({ meals }: { meals: PlanMeal[] }) {
  return (
    <ol className="space-y-3">
      {meals.map((m, i) => (
        <li key={`${m.name}-${i}`}>
          <div className="text-xs font-semibold tracking-wide text-emerald-800 uppercase">{m.name}</div>
          <ul className="mt-1 space-y-0.5 text-sm text-slate-700">
            {m.items.map((item, k) => (
              <li key={k} className="flex gap-2">
                <span className="text-slate-300" aria-hidden>•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
