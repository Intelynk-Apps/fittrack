"use client";

import { useState } from "react";
import { useLiveQuery } from "@/lib/data/live";
import { logRoutineWorkout, routineForLogging, type Routine } from "@/lib/data/routines";
import { INTENSITIES, INTENSITY_LABEL, type Intensity } from "@/lib/domain/constants";
import { formatShort } from "@/lib/domain/dates";
import { weightStep } from "@/lib/domain/progress";
import { toast } from "../toast";
import { buttonClass, ghostButtonClass, inputClass } from "../ui";
import { Stepper } from "./stepper";

type Prefill = Awaited<ReturnType<typeof routineForLogging>>[number];

/**
 * Registrar una sesión de una rutina: llega con los valores de la última vez;
 * solo se ajusta lo que cambió (más repeticiones, más peso).
 */
export function RoutineLogger({ routine, date, onDone }: { routine: Routine; date: string; onDone: () => void }) {
  const query = useLiveQuery(`prefill:${routine.id}`, () => routineForLogging(routine));
  if (!query.data) {
    return <p role="status" className="py-4 text-center text-sm text-slate-400">{query.error ? "No se pudo cargar la rutina" : "Cargando rutina…"}</p>;
  }
  return <LoggerForm key={routine.id} routine={routine} date={date} prefill={query.data} onDone={onDone} />;
}

function LoggerForm({ routine, date, prefill, onDone }: { routine: Routine; date: string; prefill: Prefill[]; onDone: () => void }) {
  const [rows, setRows] = useState(prefill.map((p) => ({ ...p, done: true })));
  const [duration, setDuration] = useState(60);
  const [intensity, setIntensity] = useState<Intensity>("MODERATE");
  const [kcal, setKcal] = useState("");
  const [pending, setPending] = useState(false);
  const lastDate = prefill.map((p) => p.lastDate).filter(Boolean).sort().pop();

  const set = (id: string, patch: Partial<(typeof rows)[number]>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  async function save() {
    const exercises = rows.filter((r) => r.done).map((r) => ({
      routineExerciseId: r.id, name: r.name, sets: r.sets, reps: r.reps, weightKg: r.weightKg,
    }));
    if (!exercises.length) return toast("Marca al menos un ejercicio", "error");
    setPending(true);
    const res = await logRoutineWorkout({
      date, routineId: routine.id, durationMinutes: duration, intensity, caloriesBurned: kcal, exercises,
    });
    setPending(false);
    toast(res.ok ? (res.message ?? "Registrado") : res.error, res.ok ? "ok" : "error");
    if (res.ok) onDone();
  }

  return (
    <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/40 p-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-semibold">{routine.name}</h3>
        <span className="text-xs text-slate-500">{lastDate ? `Valores de tu última vez (${formatShort(lastDate)})` : "Primera vez con esta rutina"}</span>
      </div>
      <ul className="space-y-3">
        {rows.map((r) => {
          const base = prefill.find((p) => p.id === r.id)!;
          return (
            <li key={r.id} className={`rounded-lg bg-white p-2 ${r.done ? "" : "opacity-50"}`}>
              <label className="mb-1 flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={r.done} onChange={(e) => set(r.id, { done: e.target.checked })} className="h-4 w-4 accent-sky-600" />
                {r.name}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <Stepper label="Series" value={r.sets} min={1} max={20} onChange={(v) => set(r.id, { sets: v })} changed={r.sets - base.sets} />
                <Stepper label="Reps" value={r.reps} min={1} max={100} onChange={(v) => set(r.id, { reps: v })} changed={r.reps - base.reps} />
                <Stepper label="Kg" value={r.weightKg} step={weightStep(r.weightKg)} max={1000} onChange={(v) => set(r.id, { weightKg: v })} changed={Math.round((r.weightKg - base.weightKg) * 100) / 100} />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap gap-2">
        {[30, 45, 60, 75, 90].map((d) => (
          <button key={d} type="button" onClick={() => setDuration(d)} className={`rounded-full border px-3 py-1 text-xs font-medium ${duration === d ? "border-sky-500 bg-white text-sky-800" : "border-slate-300 text-slate-600"}`}>
            {d} min
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[1fr_1.4fr_1fr] gap-2">
        <input type="number" inputMode="numeric" min={1} value={duration} onChange={(e) => setDuration(Number(e.target.value))} aria-label="Duración en minutos" className={inputClass} />
        <select value={intensity} onChange={(e) => setIntensity(e.target.value as Intensity)} aria-label="Intensidad" className={inputClass}>
          {INTENSITIES.map((i) => <option key={i} value={i}>{INTENSITY_LABEL[i]}</option>)}
        </select>
        <input type="number" inputMode="numeric" min={0} value={kcal} onChange={(e) => setKcal(e.target.value)} placeholder="kcal (opc.)" aria-label="Calorías quemadas (opcional)" className={inputClass} />
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onDone} className={ghostButtonClass}>Cancelar</button>
        <button type="button" onClick={save} disabled={pending} className={`${buttonClass} bg-sky-600 hover:bg-sky-700`}>{pending ? "Guardando…" : "Guardar sesión"}</button>
      </div>
    </div>
  );
}
