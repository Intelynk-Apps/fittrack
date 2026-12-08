"use client";

import { useTransition } from "react";
import { deleteWorkout } from "@/server/actions/workouts";
import { isIntensity, INTENSITY_LABEL } from "@/lib/domain/constants";
import { toast } from "../toast";

interface Workout {
  id: string;
  routineName: string;
  durationMinutes: number;
  intensity: string;
  details: string | null;
  caloriesBurned: number | null;
}

export function WorkoutList({ workouts }: { workouts: Workout[] }) {
  const [pending, startTransition] = useTransition();
  if (!workouts.length) return <p className="text-sm text-slate-500">Sin ejercicio registrado este día.</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {workouts.map((w) => (
        <li key={w.id} className="flex items-start gap-3 py-2">
          <div className="min-w-0 flex-1">
            <div className="font-medium">{w.routineName}</div>
            <div className="text-xs text-slate-500">
              {w.durationMinutes} min · Intensidad {isIntensity(w.intensity) ? INTENSITY_LABEL[w.intensity].toLowerCase() : w.intensity}
              {w.caloriesBurned ? ` · 🔥 ~${w.caloriesBurned} kcal` : ""}
            </div>
            {w.details && <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{w.details}</p>}
          </div>
          <button
            type="button"
            disabled={pending}
            aria-label={`Eliminar ${w.routineName}`}
            onClick={() =>
              startTransition(async () => {
                const r = await deleteWorkout(w.id);
                if (r.ok && r.message) toast(r.message);
              })
            }
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}
