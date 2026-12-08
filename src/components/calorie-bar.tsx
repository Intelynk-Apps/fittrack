import { Flame } from "lucide-react";
import { formatKcal, progressPct } from "@/lib/domain/calories";

const nf = new Intl.NumberFormat("es-MX");

/** La placa de Hoy: lo consumido en grande, el objetivo y lo que queda. */
export function CalorieBar({ consumed, target, burned }: { consumed: number; target: number; burned: number }) {
  const pct = progressPct(consumed, target);
  const over = consumed > target;
  const remaining = target - consumed;
  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <p className="leading-none">
          <span className="numeral text-[64px] leading-[0.85] font-bold text-ink">{nf.format(consumed)}</span>
          <span className="numeral ml-2 text-2xl font-medium text-muted">/ {nf.format(target)} kcal</span>
        </p>
        <p className={`pb-1 text-right text-sm font-semibold ${over ? "text-bad" : "text-gold-ink"}`}>
          {over ? `${formatKcal(-remaining)} de más` : `Quedan ${formatKcal(remaining)}`}
        </p>
      </div>
      <div
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-sunken"
        role="progressbar"
        aria-label="Calorías del día"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`h-full rounded-full transition-[width] duration-500 ${over ? "bg-bad" : "bg-gold"}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <div className="mt-2 flex justify-between gap-3 text-xs text-muted">
        <span>{pct}% de tu objetivo, aproximado</span>
        {burned > 0 && (
          <span className="inline-flex items-center gap-1">
            <Flame size={13} strokeWidth={1.75} aria-hidden className="text-warn" />
            {formatKcal(burned)} quemadas
          </span>
        )}
      </div>
    </div>
  );
}
