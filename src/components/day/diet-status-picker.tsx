"use client";

import { useOptimistic, useTransition } from "react";
import { setDietStatus } from "@/lib/data/mutations";
import { DIET_STATUSES, DIET_STATUS_LABEL, type DietStatus } from "@/lib/domain/constants";
import { STATUS_STYLE } from "../status";
import { toast } from "../toast";

/** Sin respuesta (`status` null) no hay ninguna opción marcada. */
export function DietStatusPicker({ date, status }: { date: string; status: DietStatus | null }) {
  const [optimistic, setOptimistic] = useOptimistic<DietStatus | null>(status);
  const [, startTransition] = useTransition();

  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Cómo fue la dieta">
      {DIET_STATUSES.map((s) => {
        const active = optimistic === s;
        const Icon = STATUS_STYLE[s].icon;
        return (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() =>
              startTransition(async () => {
                setOptimistic(s);
                const fd = new FormData();
                fd.set("date", date);
                fd.set("dietStatus", s);
                const r = await setDietStatus(fd);
                if (!r.ok) toast(r.error, "error");
              })
            }
            className={`flex items-center justify-center gap-2 rounded-xl border min-h-11 px-2 text-sm transition-colors ${
              active ? STATUS_STYLE[s].active : "border-line text-muted hover:text-ink"
            }`}
          >
            <Icon size={16} strokeWidth={active ? 2 : 1.5} aria-hidden />
            <span className={`leading-tight ${active ? "font-semibold" : "font-medium"}`}>{s === "ON_TRACK" ? "Cumplida" : DIET_STATUS_LABEL[s]}</span>
          </button>
        );
      })}
    </div>
  );
}
