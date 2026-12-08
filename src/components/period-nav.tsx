import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

/** Navegación anterior / siguiente para día, semana o mes. */
export function PeriodNav({ basePath, prev, next, label, sublabel, isCurrent }: {
  basePath: string;
  prev: string;
  next: string;
  label: string;
  sublabel?: string;
  isCurrent: boolean;
}) {
  const arrow =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:border-gold hover:text-gold-ink";
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-[34px] leading-none font-bold text-ink">{label}</h1>
        {sublabel && <p className="mt-1 text-sm text-muted first-letter:uppercase">{sublabel}</p>}
      </div>
      {!isCurrent && (
        <Link href={basePath} className="rounded-full border border-gold px-3 py-1.5 text-sm font-semibold text-gold-ink transition-colors hover:bg-gold-soft">
          Hoy
        </Link>
      )}
      <Link href={`${basePath}?fecha=${prev}`} className={arrow} aria-label="Anterior">
        <ChevronLeft size={20} strokeWidth={1.75} aria-hidden />
      </Link>
      {isCurrent ? (
        <span className={`${arrow} pointer-events-none opacity-30`} aria-hidden>
          <ChevronRight size={20} strokeWidth={1.75} />
        </span>
      ) : (
        <Link href={`${basePath}?fecha=${next}`} className={arrow} aria-label="Siguiente">
          <ChevronRight size={20} strokeWidth={1.75} aria-hidden />
        </Link>
      )}
    </div>
  );
}
