"use client";

import { X } from "lucide-react";
import { useTransition } from "react";
import { deleteWorkout } from "@/lib/data/mutations";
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
  if (!workouts.length) return <p className="text-sm text-muted">Sin ejercicio registrado este día.</p>;
  return (
    <ul className="-my-1 divide-y divide-line">
      {workouts.map((w) => {
        const intensity = isIntensity(w.intensity) ? INTENSITY_LABEL[w.intensity].toLowerCase() : w.intensity;
        return (
          <li key={w.id} className="flex items-start gap-3 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="font-medium text-ink">{w.routineName}</div>
              <div className="text-xs text-muted">
                {w.durationMinutes} min, intensidad {intensity}
                {w.caloriesBurned ? `, unas ${w.caloriesBurned} kcal` : ""}
              </div>
              {w.details && <p className="mt-1 text-sm whitespace-pre-line text-ink-soft">{w.details}</p>}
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
              className="-mr-1 flex h-8 w-8 items-center justify-center rounded-full text-faint transition-colors hover:bg-bad-soft hover:text-bad"
            >
              <X size={16} strokeWidth={1.75} aria-hidden />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
