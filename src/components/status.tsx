import type { DietStatus } from "@/lib/domain/constants";
import { DIET_STATUS_LABEL } from "@/lib/domain/constants";
import type { RuptureLevel } from "@/lib/domain/ruptures";
import { ruptureMessage } from "@/lib/domain/ruptures";

export const STATUS_STYLE: Record<DietStatus, { dot: string; chip: string; emoji: string }> = {
  ON_TRACK: { dot: "bg-emerald-500", chip: "bg-emerald-100 text-emerald-800", emoji: "✅" },
  PARTIAL: { dot: "bg-amber-400", chip: "bg-amber-100 text-amber-800", emoji: "🟡" },
  BROKEN: { dot: "bg-rose-500", chip: "bg-rose-100 text-rose-800", emoji: "❌" },
};

export function StatusChip({ status }: { status: DietStatus | null }) {
  if (!status) return <span className="text-xs text-slate-400">Sin registro</span>;
  const s = STATUS_STYLE[status];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.chip}`}>{DIET_STATUS_LABEL[status]}</span>;
}

const LEVEL_STYLE: Record<RuptureLevel, { box: string; filled: string }> = {
  OK: { box: "border-emerald-200 bg-emerald-50 text-emerald-900", filled: "bg-emerald-500" },
  AT_LIMIT: { box: "border-amber-200 bg-amber-50 text-amber-900", filled: "bg-amber-500" },
  EXCEEDED: { box: "border-rose-200 bg-rose-50 text-rose-900", filled: "bg-rose-500" },
};

/** Indicador semanal de rupturas. Solo informa: nunca bloquea el registro. */
export function RuptureMeter({ count, limit, level, compact = false }: {
  count: number; limit: number; level: RuptureLevel; compact?: boolean;
}) {
  const s = LEVEL_STYLE[level];
  const slots = Math.max(limit, count);
  return (
    <div className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${s.box}`} role="status">
      <div className="flex gap-1" aria-hidden>
        {Array.from({ length: slots }, (_, i) => (
          <span
            key={i}
            className={`h-3 w-3 rounded-full ${i < count ? s.filled : "border-2 border-current opacity-30"} ${
              i >= limit ? "ring-2 ring-rose-300" : ""
            }`}
          />
        ))}
      </div>
      <div className="text-sm">
        <span className="font-semibold tabular-nums">
          {count}/{limit}
        </span>{" "}
        {!compact && <span>· {ruptureMessage(count, limit)}</span>}
      </div>
    </div>
  );
}
