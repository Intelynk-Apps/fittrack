"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { choiceClass } from "@/components/ui";
import { SummaryView } from "./summary-view";
import { WeekView } from "./week-view";

/** Semana y mes en una sola pestaña. */
export function ProgressView() {
  const params = useSearchParams();
  const month = params.get("vista") === "mes";
  const fecha = params.get("fecha");
  const keep = fecha ? `fecha=${encodeURIComponent(fecha)}` : "";
  return (
    <>
      <nav aria-label="Periodo" className="flex gap-2">
        <Link href={`/progreso/${keep ? `?${keep}` : ""}`} aria-current={!month ? "page" : undefined} className={choiceClass(!month)}>Semana</Link>
        <Link href={`/progreso/?vista=mes${keep ? `&${keep}` : ""}`} aria-current={month ? "page" : undefined} className={choiceClass(month)}>Mes</Link>
      </nav>
      {month ? <SummaryView /> : <WeekView />}
    </>
  );
}
