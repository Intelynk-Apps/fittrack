"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { addMealFromPreset } from "@/lib/data/mutations";
import { toast } from "../toast";

interface Preset { id: string; name: string; calories: number; isOffPlan: boolean; icon: string }

const VISIBLE = 6;

/** Un toque = una comida registrada. El punto ámbar marca lo que cuenta como ruptura. */
export function PresetGrid({ date, presets }: { date: string; presets: Preset[] }) {
  const [pending, startTransition] = useTransition();
  const [all, setAll] = useState(false);
  if (!presets.length) {
    return (
      <p className="text-sm text-muted">
        Aún no tienes alimentos frecuentes. <Link href="/perfil/#frecuentes" className="font-medium text-gold-ink underline-offset-2 hover:underline">Agrégalos en Perfil</Link> para registrarlos con un toque.
      </p>
    );
  }
  const shown = all ? presets : presets.slice(0, VISIBLE);
  return (
    <>
    <div className="-mx-2 grid grid-cols-2 gap-x-2 gap-y-0.5 sm:grid-cols-3">
      {shown.map((p) => (
        <button
          key={p.id}
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const fd = new FormData();
              fd.set("date", date);
              fd.set("presetId", p.id);
              const r = await addMealFromPreset(fd);
              toast(r.ok ? (r.message ?? "Registrado") : r.error, r.ok ? "ok" : "error");
            })
          }
          className="flex items-center gap-3 rounded-lg px-2 py-2 text-left text-sm transition-[transform,background-color] hover:bg-sunken active:scale-[0.98] disabled:opacity-60"
        >
          <span className="w-6 shrink-0 text-center text-lg opacity-90" aria-hidden>{p.icon}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate leading-snug text-ink">{p.name}</span>
            <span className="flex items-center gap-1.5 text-xs text-faint">
              <span className="tabular-nums">{p.calories} kcal</span>
              {p.isOffPlan && <span className="h-1.5 w-1.5 rounded-full bg-warn" title="Fuera del plan" aria-label="fuera del plan" role="img" />}
            </span>
          </span>
        </button>
      ))}
    </div>
    {presets.length > VISIBLE && (
      <button type="button" onClick={() => setAll(!all)} className="mt-2 text-xs font-medium text-muted transition-colors hover:text-ink">
        {all ? "Ver menos" : `Ver los ${presets.length}`}
      </button>
    )}
    </>
  );
}
