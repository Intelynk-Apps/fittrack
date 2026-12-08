"use client";

import { ArrowDown, ArrowUp, Minus, Plus } from "lucide-react";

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
  const btn =
    "flex h-9 w-full items-center justify-center rounded-lg border border-line bg-surface text-ink-soft transition-[transform,border-color] hover:border-gold active:scale-95";
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-center justify-between text-[11px] text-muted">
        <span>{label}</span>
        {changed ? (
          <span className={`inline-flex items-center gap-0.5 font-semibold ${changed > 0 ? "text-good" : "text-warn"}`}>
            {changed > 0 ? <ArrowUp size={11} strokeWidth={2.5} aria-hidden /> : <ArrowDown size={11} strokeWidth={2.5} aria-hidden />}
            <span className="sr-only">{changed > 0 ? "más" : "menos"}</span>
            {Math.abs(changed)}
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
        className="numeral h-11 w-full min-w-0 rounded-lg border border-line-strong bg-surface px-1 text-center text-2xl font-semibold text-ink outline-none focus-visible:border-gold"
      />
      <div className="mt-1 grid grid-cols-2 gap-1">
        <button type="button" className={btn} aria-label={`Menos ${label}`} onClick={() => onChange(clamp(value - step))}>
          <Minus size={16} strokeWidth={2} aria-hidden />
        </button>
        <button type="button" className={btn} aria-label={`Más ${label}`} onClick={() => onChange(clamp(value + step))}>
          <Plus size={16} strokeWidth={2} aria-hidden />
        </button>
      </div>
      {suffix && <div className="sr-only">{suffix}</div>}
    </div>
  );
}
