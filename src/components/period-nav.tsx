import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** Navegación anterior / siguiente para día, semana o mes. */
export function PeriodNav({ basePath, prev, next, label, sublabel, isCurrent, actions }: {
  basePath: string;
  prev: string;
  next: string;
  label: string;
  sublabel?: string;
  isCurrent: boolean;
  /** Botones extra junto a las flechas (por ejemplo, el menú del día). */
  actions?: ReactNode;
}) {
  const at = (d: string) => `${basePath}${basePath.includes("?") ? "&" : "?"}fecha=${d}`;
  const arrow =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:border-gold hover:text-gold-ink";
  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-[28px] leading-tight font-extrabold tracking-tight text-ink">{label}</h1>
        {sublabel && <p className="mt-1 text-sm text-muted first-letter:uppercase">{sublabel}</p>}
      </div>
      {actions}
      {!isCurrent && (
        <Link href={basePath} className="flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-gold-ink transition-colors hover:bg-sunken">
          Hoy
        </Link>
      )}
      <Link href={at(prev)} className={arrow} aria-label="Anterior">
        <ChevronLeft size={20} strokeWidth={1.75} aria-hidden />
      </Link>
      {isCurrent ? (
        <span className={`${arrow} pointer-events-none opacity-30`} aria-hidden>
          <ChevronRight size={20} strokeWidth={1.75} />
        </span>
      ) : (
        <Link href={at(next)} className={arrow} aria-label="Siguiente">
          <ChevronRight size={20} strokeWidth={1.75} aria-hidden />
        </Link>
      )}
    </div>
  );
}
