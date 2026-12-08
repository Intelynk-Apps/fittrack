"use client";

import { useState } from "react";
import { DocumentCard } from "@/components/documents/document-card";
import { ProgressChart } from "@/components/gym/progress-chart";
import { RoutineEditor } from "@/components/gym/routine-editor";
import { Card } from "@/components/ui";
import { buttonClass, ghostButtonClass } from "@/components/ui";
import { useLiveQuery } from "@/lib/data/live";
import { getProgress, listRoutines } from "@/lib/data/routines";
import { QueryState } from "./query-state";

export function GymView() {
  const routines = useLiveQuery("routines", listRoutines);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [filter, setFilter] = useState<string>("");
  const progress = useLiveQuery(`progress:${filter}`, () => getProgress(filter || undefined));
  const list = routines.data ?? [];
  const editingRoutine = list.find((r) => r.id === editing);

  return (
    <>
      <h1 className="text-lg font-bold">Gimnasio</h1>

      <Card
        title="Mis rutinas"
        action={editing === null && <button type="button" onClick={() => setEditing("new")} className={ghostButtonClass}>+ Nueva</button>}
      >
        <QueryState query={routines} />
        {editing !== null ? (
          <RoutineEditor key={editing} routine={editingRoutine} onClose={() => setEditing(null)} />
        ) : list.length === 0 && routines.data ? (
          <div className="space-y-3 text-sm text-slate-500">
            <p>Crea una rutina con sus ejercicios. Luego, en Hoy, la eliges con un toque y solo ajustas si subiste repeticiones o peso.</p>
            <button type="button" onClick={() => setEditing("new")} className={`${buttonClass} w-full`}>Crear mi primera rutina</button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {list.map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="font-medium">🏋️ {r.name}</div>
                  <div className="truncate text-xs text-slate-500">{r.exercises.map((e) => e.name).join(" · ")}</div>
                </div>
                <button type="button" onClick={() => setEditing(r.id)} className={ghostButtonClass}>Editar</button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Progreso">
        {list.length > 1 && (
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filtrar por rutina">
            {[{ id: "", name: "Todas" }, ...list].map((r) => (
              <button
                key={r.id || "all"}
                type="button"
                aria-pressed={filter === r.id}
                onClick={() => setFilter(r.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${filter === r.id ? "border-sky-500 bg-sky-50 text-sky-800" : "border-slate-300 text-slate-600"}`}
              >
                {r.name}
              </button>
            ))}
          </div>
        )}
        <QueryState query={progress} />
        {progress.data && (progress.data.length === 0 ? (
          <p className="text-sm text-slate-500">Registra sesiones de tus rutinas en Hoy y aquí verás cómo suben tus pesos y repeticiones.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {progress.data.map((ex) => <ProgressChart key={ex.key} exercise={ex} />)}
          </div>
        ))}
      </Card>

      <Card title="Mi rutina en PDF">
        <DocumentCard kind="rutina" />
      </Card>
    </>
  );
}
