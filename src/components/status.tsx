import { CircleCheck, CircleMinus, CircleX, type LucideIcon } from "lucide-react";
import type { DietStatus } from "@/lib/domain/constants";
import { DIET_STATUS_LABEL } from "@/lib/domain/constants";
import type { RuptureLevel } from "@/lib/domain/ruptures";
import { ruptureMessage } from "@/lib/domain/ruptures";

export const STATUS_STYLE: Record<DietStatus, { dot: string; chip: string; active: string; icon: LucideIcon }> = {
  ON_TRACK: { dot: "bg-good", chip: "bg-good-soft text-good", active: "border-good bg-good-soft text-good", icon: CircleCheck },
  PARTIAL: { dot: "bg-warn", chip: "bg-warn-soft text-warn", active: "border-warn bg-warn-soft text-warn", icon: CircleMinus },
  BROKEN: { dot: "bg-bad", chip: "bg-bad-soft text-bad", active: "border-bad bg-bad-soft text-bad", icon: CircleX },
};

export function StatusChip({ status }: { status: DietStatus | null }) {
  if (!status) return <span className="text-xs text-faint">Sin registro</span>;
  const s = STATUS_STYLE[status];
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${s.chip}`}>
      <Icon size={12} strokeWidth={2} aria-hidden />
      {DIET_STATUS_LABEL[status]}
    </span>
  );
}

const LEVEL_STYLE: Record<RuptureLevel, { text: string; filled: string }> = {
  OK: { text: "text-ink-soft", filled: "bg-gold" },
  AT_LIMIT: { text: "text-warn", filled: "bg-warn" },
  EXCEEDED: { text: "text-bad", filled: "bg-bad" },
};

/** Indicador semanal de rupturas. Solo informa: nunca bloquea el registro. */
export function RuptureMeter({ count, limit, level, compact = false }: {
  count: number; limit: number; level: RuptureLevel; compact?: boolean;
}) {
  const s = LEVEL_STYLE[level];
  const slots = Math.max(limit, count, 1);
  return (
    <div className={`flex items-center gap-3 ${s.text}`} role="status">
      <div className="flex gap-1.5" aria-hidden>
        {Array.from({ length: slots }, (_, i) => (
          <span
            key={i}
            className={`h-2.5 w-2.5 rotate-45 rounded-[2px] ${i < count ? s.filled : "border border-line-strong"} ${
              i >= limit ? "outline outline-1 outline-offset-2 outline-bad/50" : ""
            }`}
          />
        ))}
      </div>
      <p className="text-sm">
        <span className="numeral mr-1.5 text-base font-semibold">{count}/{limit}</span>
        {!compact && <span>{ruptureMessage(count, limit)}</span>}
      </p>
    </div>
  );
}
