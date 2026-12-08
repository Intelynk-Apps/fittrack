"use client";

import Link from "next/link";
import { Card, chipLinkClass } from "@/components/ui";
import { today } from "@/lib/clock";
import { getDietPlan } from "@/lib/data/diet-plan";
import { useLiveQuery } from "@/lib/data/live";
import { weekdayIndex } from "@/lib/domain/dates";
import { planIsEmpty, WEEKDAYS } from "@/lib/domain/diet-plan";
import { PlanMeals } from "./plan-meals";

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
        <PlanMeals meals={meals} />
      ) : (
        <p className="text-sm text-muted">Tu plan no tiene nada para este día. Agrégalo en Perfil, en «Mi plan por día».</p>
      )}
    </Card>
  );
}
