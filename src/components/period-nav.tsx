import Link from "next/link";

/** Navegación anterior / siguiente para día, semana o mes. */
export function PeriodNav({ basePath, prev, next, current, label, sublabel, isCurrent }: {
  basePath: string;
  prev: string;
  next: string;
  current: string;
  label: string;
  sublabel?: string;
  isCurrent: boolean;
}) {
  const link = "rounded-xl border border-slate-200 bg-white px-3 py-2 text-lg leading-none hover:bg-slate-50";
  return (
    <div className="flex items-center gap-2">
      <Link href={`${basePath}?fecha=${prev}`} className={link} aria-label="Anterior">‹</Link>
      <div className="flex-1 text-center">
        <h1 className="text-lg font-bold">{label}</h1>
        {sublabel && <p className="text-xs text-slate-500">{sublabel}</p>}
      </div>
      {isCurrent ? (
        <span className={`${link} invisible`}>›</span>
      ) : (
        <Link href={`${basePath}?fecha=${next}`} className={link} aria-label="Siguiente">›</Link>
      )}
      {!isCurrent && (
        <Link href={basePath} className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white">
          Hoy
        </Link>
      )}
      <span className="sr-only">{current}</span>
    </div>
  );
}
