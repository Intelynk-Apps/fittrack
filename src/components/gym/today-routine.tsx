"use client";

import { Check, Dumbbell, Repeat } from "lucide-react";
import { useState } from "react";
import { useLiveQuery } from "@/lib/data/live";
import { listRoutines, routineForLogging, type Routine } from "@/lib/data/routines";
import { weekdayIndex } from "@/lib/domain/dates";
import { routinesForDay } from "@/lib/domain/routine-days";
import { Card, choiceClass, ghostButtonClass, secondaryButtonClass } from "../ui";
import { RoutineLogger } from "./routine-logger";

const nf = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 1 });

/**
 * En Hoy: la rutina que toca (si tiene días asignados) con sus ejercicios.
 * Se puede elegir otra si ese día se hizo una distinta.
 */
export function TodayRoutine({ date, workouts }: { date: string; workouts: { routineId: string | null }[] }) {
  const routines = useLiveQuery("routines", listRoutines);
  const [choice, setChoice] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [logging, setLogging] = useState(false);
  const list = routines.data ?? [];
  if (!list.length) return null;

  const scheduled = routinesForDay(list, weekdayIndex(date));
  const doneIds = new Set(workouts.map((w) => w.routineId).filter(Boolean));
  const done = list.find((r) => doneIds.has(r.id));
  const selected = list.find((r) => r.id === choice) ?? done ?? scheduled[0] ?? null;
  const usesDays = list.some((r) => r.weekdays.length > 0);
  const swapped = selected && scheduled.length > 0 && !scheduled.some((r) => r.id === selected.id);

  const title = done ? "Tu rutina" : scheduled.length ? (swapped ? "Rutina del día" : "Hoy te toca") : "Rutina";
  const pick = (id: string) => {
    setChoice(id);
    setPicking(false);
    setLogging(false);
  };
  const others = list.filter((r) => r.id !== selected?.id);

  return (
    <Card title={title}>
      {!selected ? (
        <div>
          <p className="mb-3 text-sm text-muted">{usesDays ? "Hoy no te toca rutina. Si entrenaste, elige cuál." : "¿Qué rutina vas a hacer?"}</p>
          <RoutineChips routines={list} onPick={pick} />
        </div>
      ) : logging ? (
        <RoutineLogger routine={selected} date={date} onDone={() => setLogging(false)} />
      ) : (
        <>
          <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-lg font-extrabold text-ink">{selected.name}</span>
            {doneIds.has(selected.id) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-good-soft px-2 py-0.5 text-xs font-bold text-good">
                <Check size={12} strokeWidth={3} aria-hidden />
                Registrada
              </span>
            )}
            {swapped && (
              <span className="text-xs font-semibold text-muted">en lugar de {scheduled.map((r) => r.name).join(" o ")}</span>
            )}
          </div>
          <ExerciseList routine={selected} />
          <div className="mt-4 flex flex-wrap gap-2">
            {!doneIds.has(selected.id) && (
              <button type="button" onClick={() => setLogging(true)} className={secondaryButtonClass}>
                <Dumbbell size={16} strokeWidth={2} aria-hidden />
                Registrar {selected.name}
              </button>
            )}
            {others.length > 0 && (
              <button type="button" aria-expanded={picking} onClick={() => setPicking(!picking)} className={ghostButtonClass}>
                <Repeat size={16} strokeWidth={2} aria-hidden />
                {doneIds.has(selected.id) ? "Ver otra rutina" : "Hice otra rutina"}
              </button>
            )}
          </div>
          {picking && (
            <div className="mt-3">
              <RoutineChips routines={others} onPick={pick} scheduledIds={new Set(scheduled.map((r) => r.id))} />
            </div>
          )}
        </>
      )}
    </Card>
  );
}

function RoutineChips({ routines, onPick, scheduledIds }: { routines: Routine[]; onPick: (id: string) => void; scheduledIds?: Set<string> }) {
  return (
    <div className="flex flex-wrap gap-2">
      {routines.map((r) => (
        <button key={r.id} type="button" onClick={() => onPick(r.id)} className={choiceClass(false)}>
          {r.name}
          {scheduledIds?.has(r.id) && <span className="ml-1.5 text-xs text-gold-ink">hoy</span>}
        </button>
      ))}
    </div>
  );
}

/** Ejercicios con los valores de la última vez (o los de la rutina si es la primera). */
function ExerciseList({ routine }: { routine: Routine }) {
  const prefill = useLiveQuery(`prefill:${routine.id}`, () => routineForLogging(routine));
  const rows = prefill.data ?? routine.exercises;
  return (
    <ol className="divide-y divide-line">
      {rows.map((e, i) => (
        <li key={e.id} className="flex items-baseline gap-3 py-2">
          <span className="w-5 shrink-0 text-right text-xs font-bold text-muted tabular-nums">{i + 1}</span>
          <span className="min-w-0 flex-1 font-semibold text-ink">{e.name}</span>
          <span className="shrink-0 text-sm text-muted tabular-nums">
            {e.sets} × {e.reps}
            {e.weightKg > 0 ? <>, <span className="font-bold text-ink-soft">{nf.format(e.weightKg)}</span> kg</> : ", tu peso"}
          </span>
        </li>
      ))}
    </ol>
  );
}
