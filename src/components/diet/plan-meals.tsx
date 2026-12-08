"use client";

import { Check, Plus, X } from "lucide-react";
import { useState, useTransition } from "react";
import { addMeal } from "@/lib/data/mutations";
import type { PlanMeal } from "@/lib/domain/diet-plan";
import { estimateMeal, mealCategoryFor, type MealEstimate } from "@/lib/domain/kcal-estimate";
import { toast } from "../toast";

const nf = new Intl.NumberFormat("es-MX");

/** "≈ 235 kcal" si es estimado, "235 kcal" si todo traía cantidad. */
export function KcalLabel({ estimate, className = "" }: { estimate: MealEstimate; className?: string }) {
  if (!estimate.kcal && estimate.unknown.length) return null;
  const title = estimate.unknown.length ? `Sin calcular: ${estimate.unknown.join(", ")}` : estimate.exact ? undefined : "Aproximado";
  return (
    <span className={`whitespace-nowrap text-xs text-muted tabular-nums ${className}`} title={title}>
      {estimate.exact ? "" : "≈ "}
      <span className="numeral text-base font-semibold text-ink-soft">{nf.format(estimate.kcal)}</span> kcal
    </span>
  );
}

/** Lista de comidas de un día del plan. Con `date`, cada comida se puede registrar. */
export function PlanMeals({ meals, date }: { meals: PlanMeal[]; date?: string }) {
  return (
    <ol className="space-y-4">
      {meals.map((m, i) => (
        <PlanMealRow key={`${m.name}-${i}`} meal={m} date={date} />
      ))}
    </ol>
  );
}

function PlanMealRow({ meal, date }: { meal: PlanMeal; date?: string }) {
  const estimate = estimateMeal(meal.items);
  const [editing, setEditing] = useState(false);
  const [kcal, setKcal] = useState(String(estimate.kcal || ""));
  const [pending, startTransition] = useTransition();

  const register = () =>
    startTransition(async () => {
      const fd = new FormData();
      fd.set("date", date!);
      fd.set("name", `${meal.name}: ${meal.items.join(", ")}`.slice(0, 120));
      fd.set("category", mealCategoryFor(meal.name));
      fd.set("calories", kcal || "0");
      const r = await addMeal(fd);
      toast(r.ok ? `${meal.name} registrado` : r.error, r.ok ? "ok" : "error");
      if (r.ok) setEditing(false);
    });

  return (
    <li className="grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-2 sm:grid-cols-[9rem_1fr]">
      <div className="pt-px text-sm text-muted">{meal.name}</div>
      <div className="flex min-w-0 items-start gap-3">
        <ul className="min-w-0 flex-1 space-y-1 text-sm text-ink">
          {meal.items.map((item, k) => (
            <li key={k} className="leading-snug">{item}</li>
          ))}
        </ul>
        <div className="flex shrink-0 items-center gap-1">
          {!editing && <KcalLabel estimate={estimate} />}
          {date && !editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              aria-label={`Registrar ${meal.name.toLowerCase()}`}
              title="Registrar en comidas del día"
              className="-mr-1 flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-sunken hover:text-ink"
            >
              <Plus size={16} strokeWidth={1.75} aria-hidden />
            </button>
          )}
        </div>
      </div>
      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            register();
          }}
          className="col-span-2 flex items-center justify-end gap-2"
        >
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={10000}
              value={kcal}
              onChange={(e) => setKcal(e.target.value)}
              aria-label={`Kcal de ${meal.name.toLowerCase()}`}
              className="w-24 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-base text-ink tabular-nums outline-none focus-visible:border-gold"
              autoFocus
            />
            kcal
          </label>
          <button type="submit" disabled={pending} className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3 py-1.5 text-sm font-semibold text-on-gold transition-colors hover:bg-gold-strong disabled:opacity-50">
            <Check size={15} strokeWidth={2} aria-hidden />
            Registrar
          </button>
          <button type="button" onClick={() => setEditing(false)} aria-label="Cancelar" className="flex h-8 w-8 items-center justify-center rounded-full text-faint hover:bg-sunken hover:text-ink">
            <X size={16} strokeWidth={1.75} aria-hidden />
          </button>
        </form>
      )}
    </li>
  );
}
