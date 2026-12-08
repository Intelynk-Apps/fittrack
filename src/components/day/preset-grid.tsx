"use client";

import { useTransition } from "react";
import { addMealFromPreset } from "@/server/actions/meals";
import { toast } from "../toast";

interface Preset { id: string; name: string; calories: number; isOffPlan: boolean; icon: string }

/** Un toque = una comida registrada. */
export function PresetGrid({ date, presets }: { date: string; presets: Preset[] }) {
  const [pending, startTransition] = useTransition();
  if (!presets.length) {
    return <p className="text-sm text-slate-500">Agrega alimentos frecuentes en la sección Alimentos.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {presets.map((p) => (
        <button
          key={p.id}
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const fd = new FormData();
              fd.set("date", date);
              fd.set("presetId", p.id);
              const r = await addMealFromPreset(fd);
              toast(r.ok ? (r.message ?? "Registrado") : r.error, r.ok ? "ok" : "error");
            })
          }
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition active:scale-95 disabled:opacity-60 ${
            p.isOffPlan ? "border-orange-200 bg-orange-50 hover:bg-orange-100" : "border-slate-200 bg-white hover:bg-slate-50"
          }`}
        >
          <span className="text-xl" aria-hidden>{p.icon}</span>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 font-medium leading-snug">{p.name}</span>
            <span className="text-xs text-slate-500">
              ~{p.calories} kcal{p.isOffPlan && <span className="text-orange-700"> · fuera de plan</span>}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
