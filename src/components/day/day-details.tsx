"use client";

import { updateDayDetails } from "@/lib/data/mutations";
import { ActionForm } from "../action-form";
import { ghostButtonClass, inputClass } from "../ui";

export function DayDetails({ date, notes, targetKcal }: { date: string; notes: string; targetKcal: number }) {
  return (
    <ActionForm action={updateDayDetails} resetOnSuccess={false} className="space-y-3">
      {(pending) => (
        <>
          <input type="hidden" name="date" value={date} />
          <label className="block text-sm">
            <span className="mb-1 block text-ink-soft">Objetivo de calorías solo para este día</span>
            <input name="targetKcal" type="number" inputMode="numeric" min={500} defaultValue={targetKcal} autoComplete="off" className={inputClass} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-ink-soft">Notas</span>
            <textarea name="notes" rows={2} defaultValue={notes} placeholder="Cómo te sentiste, qué pasó…" className={inputClass} />
          </label>
          <div className="flex justify-end">
            <button type="submit" disabled={pending} className={ghostButtonClass}>
              {pending ? "Guardando…" : "Guardar notas"}
            </button>
          </div>
        </>
      )}
    </ActionForm>
  );
}
