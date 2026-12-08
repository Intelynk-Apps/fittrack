"use client";

import { updateDayDetails } from "@/server/actions/days";
import { ActionForm } from "../action-form";
import { ghostButtonClass, inputClass } from "../ui";

export function DayDetails({ date, notes, targetKcal }: { date: string; notes: string; targetKcal: number }) {
  return (
    <ActionForm action={updateDayDetails} resetOnSuccess={false} className="space-y-2">
      {(pending) => (
        <>
          <input type="hidden" name="date" value={date} />
          <label className="block text-sm">
            <span className="text-slate-600">Objetivo de calorías de este día</span>
            <input name="targetKcal" type="number" min={500} defaultValue={targetKcal} className={inputClass} />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">Notas</span>
            <textarea name="notes" rows={2} defaultValue={notes} placeholder="Cómo te sentiste, contexto…" className={inputClass} />
          </label>
          <div className="flex justify-end">
            <button type="submit" disabled={pending} className={ghostButtonClass}>
              {pending ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </>
      )}
    </ActionForm>
  );
}
