"use client";

import { useState } from "react";
import { addWorkout } from "@/server/actions/workouts";
import { INTENSITIES, INTENSITY_LABEL, type Intensity } from "@/lib/domain/constants";
import { ActionForm } from "../action-form";
import { buttonClass, inputClass } from "../ui";

interface Routine {
  routineName: string;
  durationMinutes: number;
  intensity: string;
  caloriesBurned: number | null;
  details: string | null;
}

const empty = { routineName: "", durationMinutes: "", intensity: "MODERATE" as Intensity, caloriesBurned: "", details: "" };
const DURATIONS = [20, 30, 45, 60, 90];

export function WorkoutForm({ date, recent }: { date: string; recent: Routine[] }) {
  const [v, setV] = useState(empty);
  const set = (patch: Partial<typeof empty>) => setV((prev) => ({ ...prev, ...patch }));

  return (
    <ActionForm action={addWorkout} onSuccess={() => setV(empty)} className="space-y-3">
      {(pending) => (
        <>
          <input type="hidden" name="date" value={date} />
          {recent.length > 0 && (
            <div>
              <div className="mb-1 text-xs text-slate-500">Repetir una rutina reciente:</div>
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
                    className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100"
                  >
                    {r.routineName} · {r.durationMinutes} min
                  </button>
                ))}
              </div>
            </div>
          )}
          <input
            name="routineName"
            required
            placeholder="Rutina (ej. Pierna, Cardio Zona 2)"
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
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  v.durationMinutes === String(d) ? "border-sky-500 bg-sky-50 text-sky-800" : "border-slate-300 text-slate-600"
                }`}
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
              placeholder="Minutos"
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
              placeholder="kcal (opc.)"
              value={v.caloriesBurned}
              onChange={(e) => set({ caloriesBurned: e.target.value })}
              className={inputClass}
              aria-label="Calorías quemadas (opcional)"
            />
          </div>
          <textarea
            name="details"
            rows={2}
            placeholder="Detalles (opcional): ejercicios, series, peso, distancia…"
            value={v.details}
            onChange={(e) => set({ details: e.target.value })}
            className={inputClass}
          />
          <div className="flex justify-end">
            <button type="submit" disabled={pending} className={`${buttonClass} bg-sky-600 hover:bg-sky-700`}>
              {pending ? "Guardando…" : "Registrar ejercicio"}
            </button>
          </div>
        </>
      )}
    </ActionForm>
  );
}
