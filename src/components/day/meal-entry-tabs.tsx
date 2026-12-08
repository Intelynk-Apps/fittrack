"use client";

import { PenLine, Search } from "lucide-react";
import { useState } from "react";
import type { MealCategory } from "@/lib/domain/constants";
import { FoodSearch } from "../food/food-search";
import { MealForm } from "./meal-form";

const TABS = [
  { id: "search", label: "Buscar alimento", icon: Search },
  { id: "manual", label: "Escribir a mano", icon: PenLine },
] as const;

export function MealEntryTabs({ date, defaultCategory }: { date: string; defaultCategory: MealCategory }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("search");
  return (
    <div>
      <div role="tablist" aria-label="Cómo registrar" className="mb-4 flex gap-5 border-b border-line">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls="panel-comida"
            onClick={() => setTab(id)}
            className={`-mb-px flex items-center gap-1.5 border-b-2 pb-2 text-sm font-medium transition-colors ${
              tab === id ? "border-mark text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            <Icon size={15} strokeWidth={1.75} aria-hidden />
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="panel-comida" aria-labelledby={`tab-${tab}`}>
        {tab === "search" ? <FoodSearch date={date} defaultCategory={defaultCategory} /> : <MealForm date={date} defaultCategory={defaultCategory} />}
      </div>
    </div>
  );
}
