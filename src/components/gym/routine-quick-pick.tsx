"use client";

import Link from "next/link";
import { useState } from "react";
import { useLiveQuery } from "@/lib/data/live";
import { listRoutines } from "@/lib/data/routines";
import { RoutineLogger } from "./routine-logger";

/** En la pantalla Hoy: un toque para elegir la rutina que hiciste. */
export function RoutineQuickPick({ date }: { date: string }) {
  const routines = useLiveQuery("routines", listRoutines);
  const [selected, setSelected] = useState<string | null>(null);
  const list = routines.data ?? [];
  const routine = list.find((r) => r.id === selected);

  if (routine) return <RoutineLogger routine={routine} date={date} onDone={() => setSelected(null)} />;
  if (!routines.data) return null;
  if (!list.length) {
    return (
      <p className="text-sm text-slate-500">
        Crea tus rutinas en <Link href="/gym/" className="text-sky-700 underline">Gym</Link> para registrarlas con un toque y ver tu progreso.
      </p>
    );
  }
  return (
    <div>
      <div className="mb-1 text-xs text-slate-500">¿Qué rutina hiciste?</div>
      <div className="flex flex-wrap gap-2">
        {list.map((r) => (
          <button key={r.id} type="button" onClick={() => setSelected(r.id)} className="rounded-full border border-sky-300 bg-sky-50 px-3 py-1.5 text-sm font-medium text-sky-800 hover:bg-sky-100">
            🏋️ {r.name}
          </button>
        ))}
      </div>
    </div>
  );
}
