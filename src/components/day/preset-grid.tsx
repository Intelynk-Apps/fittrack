"use client";

import Link from "next/link";
import { useTransition } from "react";
import { addMealFromPreset } from "@/lib/data/mutations";
import { toast } from "../toast";

interface Preset { id: string; name: string; calories: number; isOffPlan: boolean; icon: string }

/** Un toque = una comida registrada. */
export function PresetGrid({ date, presets }: { date: string; presets: Preset[] }) {
  const [pending, startTransition] = useTransition();
  if (!presets.length) {
    return (
      <p className="text-sm text-muted">
        Aún no tienes alimentos frecuentes. <Link href="/perfil/#frecuentes" className="font-medium text-gold-ink underline-offset-2 hover:underline">Agrégalos en Perfil</Link> para registrarlos con un toque.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {presets.map((p) => (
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
          className="group flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5 text-left text-sm transition-[transform,border-color,background-color] hover:border-gold/60 hover:bg-sunken active:scale-[0.97] disabled:opacity-60"
        >
          <span className="text-xl" aria-hidden>{p.icon}</span>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 leading-snug font-medium text-ink">{p.name}</span>
            <span className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted">
              <span className="whitespace-nowrap tabular-nums">{p.calories} kcal</span>
              {p.isOffPlan && (
                <>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap text-warn">
                    <span className="h-1 w-1 rounded-full bg-warn" aria-hidden />fuera de plan
                  </span>
                </>
              )}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
