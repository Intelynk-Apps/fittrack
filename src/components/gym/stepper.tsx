"use client";

/** Campo numérico con botones − / + grandes para el celular. */
export function Stepper({ label, value, onChange, step = 1, min = 0, max = 1000, suffix, changed }: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
  /** diferencia contra la última vez (para resaltar mejoras) */
  changed?: number;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v * 100) / 100));
  const btn = "h-9 w-full rounded-lg border border-slate-300 bg-white text-lg font-semibold leading-none text-slate-700 active:scale-95";
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
        <span>{label}</span>
        {changed ? (
          <span className={changed > 0 ? "font-semibold text-emerald-700" : "font-semibold text-amber-700"}>
            {changed > 0 ? "▲" : "▼"} {Math.abs(changed)}
          </span>
        ) : null}
      </div>
      <input
        type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : 0}
          min={min}
          max={max}
          step="any"
          aria-label={label}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className="h-10 w-full min-w-0 rounded-lg border border-slate-300 px-1 text-center text-lg font-semibold tabular-nums"
        />
      <div className="mt-1 grid grid-cols-2 gap-1">
        <button type="button" className={btn} aria-label={`Menos ${label}`} onClick={() => onChange(clamp(value - step))}>−</button>
        <button type="button" className={btn} aria-label={`Más ${label}`} onClick={() => onChange(clamp(value + step))}>+</button>
      </div>
      {suffix && <div className="sr-only">{suffix}</div>}
    </div>
  );
}
