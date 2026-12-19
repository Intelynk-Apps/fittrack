"use client";

import { useRef, useState, useTransition } from "react";
import { X } from "lucide-react";
import { createPreset, deletePreset, updateSettings } from "@/lib/data/mutations";
import { isMealCategory, MEAL_CATEGORIES, MEAL_CATEGORY_LABEL } from "@/lib/domain/constants";
import { ActionForm } from "./action-form";
import { toast } from "./toast";
import { inputClass, secondaryButtonClass } from "./ui";

export function PresetForm() {
  return (
    <ActionForm action={createPreset} className="space-y-2">
      {(pending) => (
        <>
          <div className="grid grid-cols-[4rem_1fr] gap-2">
            <input name="icon" placeholder="🍽️" maxLength={8} className={`${inputClass} text-center`} aria-label="Ícono" />
            <input name="name" required placeholder="Nombre, por ejemplo: avena con fruta…" className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input name="calories" type="number" inputMode="numeric" min={0} required placeholder="kcal aprox.…" aria-label="Calorías aproximadas" className={inputClass} />
            <select name="category" defaultValue="" className={inputClass} aria-label="Categoría sugerida">
              <option value="">Categoría según la hora</option>
              {MEAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{MEAL_CATEGORY_LABEL[c]}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 pr-2 text-sm">
              <input type="checkbox" name="isOffPlan" className="h-5 w-5 accent-warn" />
              Fuera del plan
            </label>
            <button type="submit" disabled={pending} className={secondaryButtonClass}>Agregar</button>
          </div>
        </>
      )}
    </ActionForm>
  );
}

interface Preset { id: string; name: string; calories: number; isOffPlan: boolean; icon: string; category: string | null }

export function PresetList({ presets }: { presets: Preset[] }) {
  const [pending, startTransition] = useTransition();
  return (
    <ul className="divide-y divide-line">
      {presets.map((p) => (
        <li key={p.id} className="flex items-center gap-3 py-2">
          <span className="w-6 shrink-0 text-center text-lg" aria-hidden>{p.icon}</span>
          <div className="min-w-0 flex-1">
            <div className="font-medium leading-snug break-words">{p.name}</div>
            <div className="text-xs text-muted">
              <span className="tabular-nums">~{p.calories} kcal</span>, {isMealCategory(p.category) ? MEAL_CATEGORY_LABEL[p.category].toLowerCase() : "según la hora"}
              {p.isOffPlan && <span className="ml-2 inline-flex items-center gap-1 text-warn"><span className="h-1.5 w-1.5 rounded-full bg-warn" aria-hidden />fuera del plan</span>}
            </div>
          </div>
          <button
            type="button"
            disabled={pending}
            aria-label={`Eliminar ${p.name}`}
            onClick={() =>
              startTransition(async () => {
                const r = await deletePreset(p.id);
                if (r.ok && r.message) toast(r.message);
              })
            }
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-faint transition-colors hover:bg-bad-soft hover:text-bad"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * Un ajuste numérico que se guarda solo: al dejar de escribir o al salir del campo.
 * `other` lleva el valor actual del otro ajuste, porque se guardan juntos.
 */
export function AutoSaveSetting({ field, label, hint, unit, min, max, initial, other }: {
  field: "defaultTargetKcal" | "weeklyOffPlanLimit";
  label: string;
  hint: string;
  unit?: string;
  min: number;
  max: number;
  initial: number;
  other: number;
}) {
  const [value, setValue] = useState(String(initial));
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");
  const saved = useRef(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function save(raw: string) {
    if (timer.current) clearTimeout(timer.current);
    const n = Number(raw);
    if (raw === "" || !Number.isInteger(n) || n === saved.current) return;
    if (n < min || n > max) {
      setState("error");
      setError(`Escribe un número entre ${min} y ${max}`);
      return;
    }
    setState("saving");
    const fd = new FormData();
    const isTarget = field === "defaultTargetKcal";
    fd.set("defaultTargetKcal", String(isTarget ? n : other));
    fd.set("weeklyOffPlanLimit", String(isTarget ? other : n));
    const r = await updateSettings(fd);
    if (r.ok) {
      saved.current = n;
      setState("saved");
    } else {
      setState("error");
      setError(r.error);
    }
  }

  return (
    <div>
      <label className="block">
        <span className="block font-bold text-ink">{label}</span>
        <span className="mb-3 block text-sm text-muted">{hint}</span>
        <span className="flex items-center gap-3">
          <input
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setState("idle");
              if (timer.current) clearTimeout(timer.current);
              const next = e.target.value;
              timer.current = setTimeout(() => void save(next), 900);
            }}
            onBlur={() => void save(value)}
            className={`${inputClass} numeral max-w-40 text-2xl font-extrabold`}
            aria-describedby={`${field}-estado`}
          />
          {unit && <span className="text-muted">{unit}</span>}
        </span>
      </label>
      <p id={`${field}-estado`} role="status" className={`mt-2 min-h-5 text-sm ${state === "error" ? "text-bad" : "text-muted"}`}>
        {state === "saving" ? "Guardando…" : state === "saved" ? "Guardado" : state === "error" ? error : "Se guarda solo"}
      </p>
    </div>
  );
}
