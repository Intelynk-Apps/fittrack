import type { ReactNode } from "react";

/**
 * Sección de pantalla: sin recuadro, separada de la anterior por una línea fina.
 * `tone="plaque"` es la cifra principal (una por pantalla): sin línea y con más aire.
 */
export function Card({ title, action, children, className = "", tone = "plain", id }: {
  title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; tone?: "plain" | "plaque"; id?: string;
}) {
  const base = tone === "plaque" ? "pt-2 pb-4" : "border-t border-line pt-6 pb-2";
  return (
    <section id={id} className={`${base} scroll-mt-20 ${className}`}>
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="min-w-0 text-[15px] font-semibold tracking-tight text-ink">{title}</h2>}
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
    <div>
      <div className="text-xs text-muted">{label}</div>
      <div className={`numeral mt-0.5 text-[26px] leading-tight font-extrabold ${color}`}>{value}</div>
      {hint && <div className="text-xs leading-snug text-muted">{hint}</div>}
    </div>
  );
}

/** Píldora de acción secundaria en el encabezado de una sección. */
export const chipLinkClass =
  "-my-3 inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap px-1 text-xs font-semibold text-muted transition-colors hover:text-gold-ink";

export const inputClass =
  "min-h-11 w-full rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-faint transition-colors outline-none focus-visible:border-gold focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-gold/40";
export const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2 font-bold text-on-gold transition-colors hover:bg-gold-strong disabled:opacity-50";
export const ghostButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-sunken hover:text-ink disabled:opacity-50";
/** Acción secundaria con contorno: la dorada se reserva para la acción principal. */
export const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-sunken disabled:opacity-50";
export const dangerTextClass = "text-sm font-medium text-bad hover:underline";

/** Opción seleccionable en forma de píldora (duraciones, porciones, filtros). */
export function choiceClass(active: boolean): string {
  return `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${
    active ? "border-ink bg-ink text-canvas" : "border-line text-muted hover:border-line-strong hover:text-ink"
  }`;
}
