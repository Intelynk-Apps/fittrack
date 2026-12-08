import type { ReactNode } from "react";

/**
 * Sección de pantalla. `tone="plaque"` es la placa principal (una por pantalla):
 * filo dorado arriba y un poco más de aire.
 */
export function Card({ title, action, children, className = "", tone = "plain", id }: {
  title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; tone?: "plain" | "plaque"; id?: string;
}) {
  const base =
    tone === "plaque"
      ? "relative overflow-hidden rounded-2xl border border-line bg-surface p-5 before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-gold"
      : "rounded-2xl border border-line bg-surface p-4";
  return (
    <section id={id} className={`${base} scroll-mt-20 ${className}`}>
      {(title || action) && (
        <header className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="min-w-0 text-[15px] font-semibold text-ink">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, tone = "default" }: {
  label: string; value: ReactNode; hint?: ReactNode; tone?: "default" | "good" | "warn" | "bad";
}) {
  const color = { default: "text-ink", good: "text-good", warn: "text-warn", bad: "text-bad" }[tone];
  return (
    <div className="rounded-xl bg-sunken px-3 py-2.5">
      <div className="text-xs text-muted">{label}</div>
      <div className={`numeral text-[28px] leading-tight font-semibold ${color}`}>{value}</div>
      {hint && <div className="text-xs text-muted">{hint}</div>}
    </div>
  );
}

/** Píldora de acción secundaria en el encabezado de una sección. */
export const chipLinkClass =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-gold hover:text-gold-ink";

export const inputClass =
  "w-full rounded-xl border border-line-strong bg-surface px-3 py-2 text-base text-ink placeholder:text-faint transition-colors outline-none focus-visible:border-gold focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-gold/40";
export const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2 font-semibold text-on-gold transition-colors hover:bg-gold-strong disabled:opacity-50";
export const ghostButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-line-strong px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:border-gold hover:text-ink disabled:opacity-50";
export const dangerTextClass = "text-sm font-medium text-bad hover:underline";

/** Opción seleccionable en forma de píldora (duraciones, porciones, filtros). */
export function choiceClass(active: boolean): string {
  return `rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
    active ? "border-gold bg-gold-soft text-ink" : "border-line text-muted hover:border-line-strong hover:text-ink"
  }`;
}
