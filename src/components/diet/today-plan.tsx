"use client";

import Link from "next/link";
import { Card, chipLinkClass } from "@/components/ui";
import { today } from "@/lib/clock";
import { getDietPlan } from "@/lib/data/diet-plan";
import { useLiveQuery } from "@/lib/data/live";
import { weekdayIndex } from "@/lib/domain/dates";
import { planIsEmpty, WEEKDAYS } from "@/lib/domain/diet-plan";
import { estimateMeal } from "@/lib/domain/kcal-estimate";
import { KcalLabel, PlanMeals } from "./plan-meals";

/** "Lo que te toca hoy": el día del plan que corresponde a la fecha que se ve. */
export function TodayPlan({ date }: { date: string }) {
  const query = useLiveQuery("diet-plan", getDietPlan);
  const stored = query.data;
  if (!stored || planIsEmpty(stored.plan)) return null;
  const day = weekdayIndex(date);
  const meals = stored.plan.days[day];
  const title = date === today() ? `Hoy, ${WEEKDAYS[day].toLowerCase()}, te toca` : `El ${WEEKDAYS[day].toLowerCase()} te toca`;
  return (
    <Card
      title={title}
      action={
        <Link href="/perfil/#plan" className={chipLinkClass}>
          Ver semana
        </Link>
      }
    >
      {meals.length ? (
        <>
          <PlanMeals meals={meals} date={date} />
          <DayTotal items={meals.flatMap((m) => m.items)} />
        </>
      ) : (
        <p className="text-sm text-muted">Tu plan no tiene nada para este día. Agrégalo en Perfil, en «Mi plan por día».</p>
      )}
    </Card>
  );
}

function DayTotal({ items }: { items: string[] }) {
  const total = estimateMeal(items);
  if (!total.kcal) return null;
  return (
    <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-line pt-3">
      <span className="text-xs text-faint">Calculado con una tabla de alimentos comunes. Toca + para registrar una comida.</span>
      <span className="shrink-0 text-sm text-muted">Total <KcalLabel estimate={total} /></span>
    </div>
  );
}
