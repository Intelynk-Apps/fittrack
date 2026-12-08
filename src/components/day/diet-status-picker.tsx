"use client";

import { useOptimistic, useTransition } from "react";
import { setDietStatus } from "@/server/actions/days";
import { DIET_STATUSES, DIET_STATUS_LABEL, type DietStatus } from "@/lib/domain/constants";
import { STATUS_STYLE } from "../status";
import { toast } from "../toast";

const HINT: Record<DietStatus, string> = {
  ON_TRACK: "Seguí el plan",
  PARTIAL: "Me salté o cambié comidas",
  BROKEN: "Comí fuera del plan",
};

export function DietStatusPicker({ date, status }: { date: string; status: DietStatus }) {
  const [optimistic, setOptimistic] = useOptimistic(status);
  const [, startTransition] = useTransition();

  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Estado de la dieta hoy">
      {DIET_STATUSES.map((s) => {
        const active = optimistic === s;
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
            className={`rounded-xl border-2 p-3 text-left transition ${
              active ? `${STATUS_STYLE[s].chip} border-current` : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div className="text-lg">{STATUS_STYLE[s].emoji}</div>
            <div className="text-sm font-semibold">{DIET_STATUS_LABEL[s]}</div>
            <div className="hidden text-xs opacity-70 sm:block">{HINT[s]}</div>
          </button>
        );
      })}
    </div>
  );
}
