"use client";

import { useTransition } from "react";
import { createPreset, deletePreset, updateSettings } from "@/lib/data/mutations";
import { isMealCategory, MEAL_CATEGORIES, MEAL_CATEGORY_LABEL } from "@/lib/domain/constants";
import { ActionForm } from "./action-form";
import { toast } from "./toast";
import { buttonClass, ghostButtonClass, inputClass } from "./ui";

export function PresetForm() {
  return (
    <ActionForm action={createPreset} className="space-y-2">
      {(pending) => (
        <>
          <div className="grid grid-cols-[4rem_1fr] gap-2">
            <input name="icon" placeholder="🍽️" maxLength={8} className={`${inputClass} text-center`} aria-label="Ícono" />
            <input name="name" required placeholder="Nombre (ej. Famous Star con Queso)" className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input name="calories" type="number" inputMode="numeric" min={0} required placeholder="kcal aprox." className={inputClass} />
            <select name="category" defaultValue="" className={inputClass} aria-label="Categoría sugerida">
              <option value="">Categoría según la hora</option>
              {MEAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{MEAL_CATEGORY_LABEL[c]}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isOffPlan" className="h-5 w-5 accent-orange-500" />
              Fuera del plan
            </label>
            <button type="submit" disabled={pending} className={buttonClass}>Agregar</button>
          </div>
        </>
      )}
    </ActionForm>
  );
}

interface Preset { id: string; name: string; calories: number; isOffPlan: boolean; icon: string; category: string | null }

export function PresetList({ presets }: { presets: Preset[] }) {
  const [pending, startTransition] = useTransition();
  return (
    <ul className="divide-y divide-slate-100">
      {presets.map((p) => (
        <li key={p.id} className="flex items-center gap-3 py-2">
          <span className="text-xl" aria-hidden>{p.icon}</span>
          <div className="min-w-0 flex-1">
            <div className="font-medium leading-snug break-words">{p.name}</div>
            <div className="text-xs text-slate-500">
              ~{p.calories} kcal · {isMealCategory(p.category) ? MEAL_CATEGORY_LABEL[p.category] : "según la hora"}
              {p.isOffPlan && <span className="text-orange-700"> · fuera de plan</span>}
            </div>
          </div>
          <button
            type="button"
            disabled={pending}
            aria-label={`Eliminar ${p.name}`}
            onClick={() =>
              startTransition(async () => {
                const r = await deletePreset(p.id);
                if (r.ok && r.message) toast(r.message);
              })
            }
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}

export function SettingsForm({ defaultTargetKcal, weeklyOffPlanLimit }: { defaultTargetKcal: number; weeklyOffPlanLimit: number }) {
  return (
    <ActionForm action={updateSettings} resetOnSuccess={false} className="space-y-2">
      {(pending) => (
        <>
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Límite diario de calorías (kcal)</span>
            <span className="block text-xs text-slate-500">Se aplica a hoy y a los días siguientes. Para cambiar solo un día, usa «Objetivo y notas del día» en Hoy.</span>
            <input name="defaultTargetKcal" type="number" min={500} defaultValue={defaultTargetKcal} className={inputClass} />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Rupturas recomendadas por semana</span>
            <span className="block text-xs text-slate-500">Solo es un aviso: nunca bloquea registrar más.</span>
            <input name="weeklyOffPlanLimit" type="number" min={0} max={14} defaultValue={weeklyOffPlanLimit} className={inputClass} />
          </label>
          <div className="flex justify-end">
            <button type="submit" disabled={pending} className={ghostButtonClass}>Guardar ajustes</button>
          </div>
        </>
      )}
    </ActionForm>
  );
}
