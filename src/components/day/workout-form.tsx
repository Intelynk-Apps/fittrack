"use client";

import { useState } from "react";
import { addWorkout } from "@/lib/data/mutations";
import { INTENSITIES, INTENSITY_LABEL, type Intensity } from "@/lib/domain/constants";
import { ActionForm } from "../action-form";
import { buttonClass, choiceClass, inputClass } from "../ui";

interface Routine {
  routineName: string;
  durationMinutes: number;
  intensity: string;
  caloriesBurned: number | null;
  details: string | null;
}

const empty = { routineName: "", durationMinutes: "", intensity: "MODERATE" as Intensity, caloriesBurned: "", details: "" };
const DURATIONS = [20, 30, 45, 60, 90];

export function WorkoutForm({ date, recent, onSaved }: { date: string; recent: Routine[]; onSaved?: () => void }) {
  const [v, setV] = useState(empty);
  const set = (patch: Partial<typeof empty>) => setV((prev) => ({ ...prev, ...patch }));

  return (
    <ActionForm action={addWorkout} onSuccess={() => {
      setV(empty);
      onSaved?.();
    }} className="space-y-3">
      {(pending) => (
        <>
          <input type="hidden" name="date" value={date} />
          {recent.length > 0 && (
            <div>
              <div className="mb-1.5 text-xs text-muted">Repetir una reciente</div>
              <div className="flex flex-wrap gap-2">
                {recent.map((r) => (
                  <button
                    key={r.routineName}
                    type="button"
                    onClick={() =>
                      set({
                        routineName: r.routineName,
                        durationMinutes: String(r.durationMinutes),
                        intensity: (INTENSITIES as readonly string[]).includes(r.intensity) ? (r.intensity as Intensity) : "MODERATE",
                        caloriesBurned: r.caloriesBurned ? String(r.caloriesBurned) : "",
                        details: r.details ?? "",
                      })
                    }
                    className={choiceClass(v.routineName === r.routineName)}
                  >
                    {r.routineName}, {r.durationMinutes} min
                  </button>
                ))}
              </div>
            </div>
          )}
          <input
            name="routineName"
            required
            placeholder="Actividad, por ejemplo: Correr 5 km…"
            aria-label="Actividad"
            value={v.routineName}
            onChange={(e) => set({ routineName: e.target.value })}
            className={inputClass}
            autoComplete="off"
          />
          <div className="flex flex-wrap gap-2">
            {DURATIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => set({ durationMinutes: String(d) })}
                className={choiceClass(v.durationMinutes === String(d))}
              >
                {d} min
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              name="durationMinutes"
              type="number"
              inputMode="numeric"
              min={1}
              required
              placeholder="Minutos…"
              value={v.durationMinutes}
              onChange={(e) => set({ durationMinutes: e.target.value })}
              className={inputClass}
              aria-label="Duración en minutos"
            />
            <select
              name="intensity"
              value={v.intensity}
              onChange={(e) => set({ intensity: e.target.value as Intensity })}
              className={inputClass}
              aria-label="Intensidad"
            >
              {INTENSITIES.map((i) => (
                <option key={i} value={i}>{INTENSITY_LABEL[i]}</option>
              ))}
            </select>
            <input
              name="caloriesBurned"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="kcal…"
              value={v.caloriesBurned}
              onChange={(e) => set({ caloriesBurned: e.target.value })}
              className={inputClass}
              aria-label="Calorías quemadas (opcional)"
            />
          </div>
          <textarea
            name="details"
            rows={2}
            placeholder="Detalles opcionales: distancia, ritmo, ejercicios…"
            aria-label="Detalles"
            value={v.details}
            onChange={(e) => set({ details: e.target.value })}
            className={inputClass}
          />
          <div className="flex justify-end">
            <button type="submit" disabled={pending} className={buttonClass}>
              {pending ? "Guardando…" : "Registrar ejercicio"}
            </button>
          </div>
        </>
      )}
    </ActionForm>
  );
}
