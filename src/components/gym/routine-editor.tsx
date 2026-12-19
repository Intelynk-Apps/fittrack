"use client";

import { ChevronDown, ChevronUp, Plus, X } from "lucide-react";
import { useState } from "react";
import { deleteRoutine, saveRoutine, type Routine } from "@/lib/data/routines";
import { WEEKDAY_INITIALS, WEEKDAY_NAMES } from "@/lib/domain/routine-days";
import { toast } from "../toast";
import { buttonClass, ghostButtonClass, inputClass } from "../ui";

interface Row { id?: string; key: string; name: string; sets: string; reps: string; weightKg: string }

let seq = 0;
const newRow = (): Row => ({ key: `n${++seq}`, name: "", sets: "3", reps: "10", weightKg: "0" });

/** Crear o editar una rutina con sus ejercicios (series × reps × kg iniciales). */
export function RoutineEditor({ routine, onClose }: { routine?: Routine; onClose: () => void }) {
  const [name, setName] = useState(routine?.name ?? "");
  const [rows, setRows] = useState<Row[]>(
    routine?.exercises.map((e) => ({
      id: e.id, key: e.id, name: e.name, sets: String(e.sets), reps: String(e.reps), weightKg: String(e.weightKg),
    })) ?? [newRow(), newRow(), newRow()],
  );
  const [days, setDays] = useState<number[]>(routine?.weekdays ?? []);
  const [pending, setPending] = useState(false);

  const update = (key: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const copy = [...rs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  async function save() {
    const exercises = rows
      .filter((r) => r.name.trim())
      .map((r) => ({ id: r.id, name: r.name, sets: r.sets, reps: r.reps, weightKg: r.weightKg }));
    setPending(true);
    const res = await saveRoutine({ id: routine?.id, name, exercises, weekdays: days });
    setPending(false);
    toast(res.ok ? (res.message ?? "Guardada") : res.error, res.ok ? "ok" : "error");
    if (res.ok) onClose();
  }

  async function remove() {
    if (!routine || !window.confirm(`¿Borrar la rutina "${routine.name}"? Tu historial de sesiones se conserva.`)) return;
    const res = await deleteRoutine(routine.id);
    toast(res.ok ? (res.message ?? "Eliminada") : res.error, res.ok ? "ok" : "error");
    if (res.ok) onClose();
  }

  return (
    <div className="space-y-3">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre, por ejemplo: Pecho y tríceps…"
        autoComplete="off" className={inputClass} aria-label="Nombre de la rutina" />
      <fieldset>
        <legend className="mb-1.5 text-sm text-ink-soft">¿Qué días te toca? <span className="text-muted">(opcional)</span></legend>
        <div className="flex gap-1.5">
          {WEEKDAY_INITIALS.map((letter, d) => {
            const on = days.includes(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                aria-label={WEEKDAY_NAMES[d]}
                onClick={() => setDays((ds) => (on ? ds.filter((x) => x !== d) : [...ds, d].sort((a, b) => a - b)))}
                className={`flex h-11 min-w-0 flex-1 items-center justify-center rounded-full border text-sm font-bold transition-colors ${
                  on ? "border-ink bg-ink text-canvas" : "border-line text-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="grid grid-cols-[1fr_3.25rem_3.25rem_4rem_2.75rem] gap-1 px-1 text-[11px] font-medium text-muted">
        <span>Ejercicio</span><span className="text-center">Series</span><span className="text-center">Reps</span><span className="text-center">Kg</span><span />
      </div>
      <ol className="space-y-2">
        {rows.map((r, i) => (
          <li key={r.key} className="grid grid-cols-[1fr_3.25rem_3.25rem_4rem_2.75rem] items-center gap-1">
            <div className="flex min-w-0 items-center gap-1">
              <div className="flex flex-col">
                <button type="button" onClick={() => move(i, -1)} aria-label="Subir" className="flex h-4 items-center text-faint hover:text-gold-ink"><ChevronUp size={14} aria-hidden /></button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Bajar" className="flex h-4 items-center text-faint hover:text-gold-ink"><ChevronDown size={14} aria-hidden /></button>
              </div>
              <input value={r.name} onChange={(e) => update(r.key, { name: e.target.value })} placeholder={`Ejercicio ${i + 1}`} aria-label={`Ejercicio ${i + 1}`} className={`${inputClass} px-2! py-1.5 text-sm`} />
            </div>
            <input value={r.sets} onChange={(e) => update(r.key, { sets: e.target.value })} type="number" inputMode="numeric" min={1} aria-label={`Series ${i + 1}`} className={`${inputClass} px-1! py-1.5 text-center text-sm`} />
            <input value={r.reps} onChange={(e) => update(r.key, { reps: e.target.value })} type="number" inputMode="numeric" min={1} aria-label={`Repeticiones ${i + 1}`} className={`${inputClass} px-1! py-1.5 text-center text-sm`} />
            <input value={r.weightKg} onChange={(e) => update(r.key, { weightKg: e.target.value })} type="number" inputMode="decimal" min={0} step="any" aria-label={`Kg ${i + 1}`} className={`${inputClass} px-1! py-1.5 text-center text-sm`} />
            <button type="button" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))} aria-label={`Quitar ejercicio ${i + 1}`} className="flex h-11 w-11 items-center justify-center rounded-full text-faint hover:bg-bad-soft hover:text-bad"><X size={15} aria-hidden /></button>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setRows((rs) => [...rs, newRow()])} className={`${ghostButtonClass} w-full border-dashed`}><Plus size={15} aria-hidden />Agregar ejercicio</button>
      <p className="text-xs text-muted">Usa 0 kg en ejercicios con tu peso corporal, como dominadas o fondos.</p>
      <div className="flex items-center justify-between gap-2">
        {routine ? <button type="button" onClick={remove} className="text-sm font-medium text-bad hover:underline">Borrar rutina</button> : <span />}
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className={ghostButtonClass}>Cancelar</button>
          <button type="button" onClick={save} disabled={pending} className={buttonClass}>{pending ? "Guardando…" : "Guardar rutina"}</button>
        </div>
      </div>
    </div>
  );
}
