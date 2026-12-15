"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Card, chipLinkClass } from "@/components/ui";
import { addMeal, deleteMeal } from "@/lib/data/mutations";
import { getDietPlan } from "@/lib/data/diet-plan";
import { useLiveQuery } from "@/lib/data/live";
import { weekdayIndex } from "@/lib/domain/dates";
import { planIsEmpty, type PlanMeal } from "@/lib/domain/diet-plan";
import { estimateMeal, mealCategoryFor } from "@/lib/domain/kcal-estimate";
import { findPlanEntry, planEntryName } from "@/lib/domain/plan-log";
import { toast } from "../toast";
import { KcalLabel } from "./plan-meals";

interface Entry { id: string; name: string }

/** Registra una comida del plan con sus kcal estimadas. */
export async function registerPlanMeal(date: string, meal: PlanMeal, kcal: number) {
  const fd = new FormData();
  fd.set("date", date);
  fd.set("name", planEntryName(meal));
  fd.set("category", mealCategoryFor(meal.name));
  fd.set("calories", String(kcal));
  return addMeal(fd);
}

/** Las comidas del plan para la fecha, o null si no hay plan. */
export function usePlanForDate(date: string): PlanMeal[] | null {
  const query = useLiveQuery("diet-plan", getDietPlan);
  const stored = query.data;
  if (!stored || planIsEmpty(stored.plan)) return null;
  return stored.plan.days[weekdayIndex(date)];
}

/** El plan del día como lista para palomear: palomear = registrar esa comida. */
export function PlanChecklist({ date, entries }: { date: string; entries: Entry[] }) {
  const meals = usePlanForDate(date);
  if (!meals) return null;
  return (
    <Card
      title="Tu plan"
      action={<Link href="/perfil/?seccion=dieta" className={chipLinkClass}>Ver semana</Link>}
    >
      {meals.length ? (
        <ul className="-my-1 divide-y divide-line">
          {meals.map((m, i) => (
            <PlanRow key={`${m.name}-${i}`} date={date} meal={m} entry={findPlanEntry(entries, m)} />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">Tu plan no tiene comidas para este día.</p>
      )}
    </Card>
  );
}

function PlanRow({ date, meal, entry }: { date: string; meal: PlanMeal; entry?: Entry }) {
  const estimate = estimateMeal(meal.items);
  const [pending, startTransition] = useTransition();
  const [asking, setAsking] = useState(false);
  const [kcal, setKcal] = useState("");
  const done = Boolean(entry);

  const save = (value: number) =>
    startTransition(async () => {
      const r = await registerPlanMeal(date, meal, value);
      if (!r.ok) toast(r.error, "error");
      else setAsking(false);
    });

  const toggle = () => {
    if (entry) {
      startTransition(async () => {
        const r = await deleteMeal(entry.id);
        if (!r.ok) toast(r.error, "error");
      });
    } else if (estimate.kcal > 0) {
      save(estimate.kcal);
    } else {
      // Sin cantidades conocidas no se puede estimar: se pregunta.
      setAsking(true);
    }
  };

  return (
    <li className="py-1.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        disabled={pending}
        onClick={toggle}
        className="flex min-h-12 w-full items-center gap-3 rounded-xl text-left transition-opacity disabled:opacity-60"
      >
        <span
          aria-hidden
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
            done ? "border-good bg-good text-canvas" : "border-line-strong"
          }`}
        >
          {done && <Check size={16} strokeWidth={3} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block font-bold ${done ? "text-muted" : "text-ink"}`}>{meal.name}</span>
          <span className="line-clamp-2 text-sm leading-snug text-muted">{meal.items.join(", ")}</span>
        </span>
        <KcalLabel estimate={estimate} className="shrink-0" />
      </button>
      {asking && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save(Number(kcal) || 0);
          }}
          className="mt-1 mb-2 ml-10 flex items-center gap-2"
        >
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={10000}
              value={kcal}
              onChange={(e) => setKcal(e.target.value)}
              placeholder="¿Cuántas?"
              aria-label={`Kcal de ${meal.name.toLowerCase()}`}
              className="min-h-11 w-28 rounded-xl border border-line bg-surface px-3 text-base text-ink tabular-nums outline-none focus-visible:border-gold"
              autoFocus
            />
            kcal
          </label>
          <button type="submit" disabled={pending} className="min-h-11 rounded-xl bg-gold px-4 text-sm font-bold text-on-gold hover:bg-gold-strong disabled:opacity-50">Listo</button>
          <button type="button" onClick={() => setAsking(false)} className="min-h-11 px-2 text-sm font-semibold text-muted hover:text-ink">Cancelar</button>
        </form>
      )}
    </li>
  );
}
