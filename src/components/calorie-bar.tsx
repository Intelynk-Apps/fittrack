import { formatKcal, progressPct } from "@/lib/domain/calories";

export function CalorieBar({ consumed, target, burned }: { consumed: number; target: number; burned: number }) {
  const pct = progressPct(consumed, target);
  const over = consumed > target;
  const remaining = target - consumed;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <div>
          <span className="text-3xl font-bold tabular-nums">{new Intl.NumberFormat("es-MX").format(consumed)}</span>
          <span className="text-slate-500"> / {formatKcal(target)}</span>
        </div>
        <span className={`text-sm font-medium ${over ? "text-rose-600" : "text-emerald-700"}`}>
          {over ? `+${formatKcal(-remaining)} sobre el objetivo` : `Quedan ${formatKcal(remaining)}`}
        </span>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full ${over ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <div className="mt-1 flex justify-between text-xs text-slate-500">
        <span>{pct}% del objetivo · calorías aproximadas</span>
        {burned > 0 && <span>🔥 {formatKcal(burned)} quemadas</span>}
      </div>
    </div>
  );
}
