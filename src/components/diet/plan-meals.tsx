import type { PlanMeal } from "@/lib/domain/diet-plan";

/** Lista de comidas de un día del plan. */
export function PlanMeals({ meals }: { meals: PlanMeal[] }) {
  return (
    <ol className="space-y-4">
      {meals.map((m, i) => (
        <li key={`${m.name}-${i}`} className="grid grid-cols-[6.5rem_1fr] gap-3 sm:grid-cols-[9rem_1fr]">
          <div className="pt-px text-sm font-semibold text-gold-ink">{m.name}</div>
          <ul className="space-y-1 text-sm text-ink">
            {m.items.map((item, k) => (
              <li key={k} className="leading-snug">{item}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
