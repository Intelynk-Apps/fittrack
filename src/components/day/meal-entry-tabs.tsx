"use client";

import { useState } from "react";
import type { MealCategory } from "@/lib/domain/constants";
import { FoodSearch } from "../food/food-search";
import { MealForm } from "./meal-form";

const TABS = [
  { id: "search", label: "🔎 Buscar en Open Food Facts" },
  { id: "manual", label: "✍️ Manual" },
] as const;

export function MealEntryTabs({ date, defaultCategory }: { date: string; defaultCategory: MealCategory }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("search");
  return (
    <div>
      <div role="tablist" aria-label="Cómo registrar" className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-2 py-1.5 text-xs font-medium sm:text-sm ${tab === t.id ? "bg-white shadow-sm" : "text-slate-600"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {tab === "search" ? <FoodSearch date={date} defaultCategory={defaultCategory} /> : <MealForm date={date} defaultCategory={defaultCategory} />}
      </div>
    </div>
  );
}
