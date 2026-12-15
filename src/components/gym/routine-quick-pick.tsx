"use client";

import { Dumbbell } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useLiveQuery } from "@/lib/data/live";
import { listRoutines } from "@/lib/data/routines";
import { RoutineLogger } from "./routine-logger";

/** En la pantalla Hoy: un toque para elegir la rutina que hiciste. */
export function RoutineQuickPick({ date, onSaved }: { date: string; onSaved?: () => void }) {
  const routines = useLiveQuery("routines", listRoutines);
  const [selected, setSelected] = useState<string | null>(null);
  const list = routines.data ?? [];
  const routine = list.find((r) => r.id === selected);

  if (routine) return <RoutineLogger routine={routine} date={date} onDone={() => setSelected(null)} onSaved={onSaved} />;
  if (!routines.data) return null;
  if (!list.length) {
    return (
      <p className="text-sm text-muted">
        Crea tus rutinas en <Link href="/gym/" className="font-medium text-gold-ink underline-offset-2 hover:underline">Gym</Link> para registrarlas con un toque y ver tu progreso.
      </p>
    );
  }
  return (
    <div>
      <div className="mb-2 text-sm font-medium text-ink">¿Qué rutina hiciste?</div>
      <div className="flex flex-wrap gap-2">
        {list.map((r) => (
          <button key={r.id} type="button" onClick={() => setSelected(r.id)} aria-label={r.name}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3.5 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sunken">
            <Dumbbell size={16} strokeWidth={1.75} aria-hidden className="text-muted" />
            {r.name}
          </button>
        ))}
      </div>
    </div>
  );
}
