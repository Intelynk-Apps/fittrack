"use client";

import { useOptimistic, useTransition } from "react";
import { setDietStatus } from "@/lib/data/mutations";
import { DIET_STATUSES, DIET_STATUS_LABEL, type DietStatus } from "@/lib/domain/constants";
import { STATUS_STYLE } from "../status";
import { toast } from "../toast";

const HINT: Record<DietStatus, string> = {
  ON_TRACK: "Seguí el plan",
  PARTIAL: "Cambié o salté algo",
  BROKEN: "Comí fuera del plan",
};

export function DietStatusPicker({ date, status }: { date: string; status: DietStatus }) {
  const [optimistic, setOptimistic] = useOptimistic(status);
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
            className={`flex flex-col gap-1.5 rounded-xl border p-3 text-left transition-colors ${
              active ? STATUS_STYLE[s].active : "border-line text-ink-soft hover:border-line-strong hover:bg-sunken"
            }`}
          >
            <Icon size={22} strokeWidth={active ? 2 : 1.5} aria-hidden />
            <span className="text-sm leading-tight font-semibold">{DIET_STATUS_LABEL[s]}</span>
            <span className={`hidden text-xs sm:block ${active ? "opacity-80" : "text-muted"}`}>{HINT[s]}</span>
          </button>
        );
      })}
    </div>
  );
}
