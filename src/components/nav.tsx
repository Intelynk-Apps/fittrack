"use client";

import { ChartNoAxesColumn, CircleUserRound, Dumbbell, NotebookPen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Hoy", icon: NotebookPen },
  { href: "/progreso", label: "Progreso", icon: ChartNoAxesColumn },
  { href: "/gym", label: "Gym", icon: Dumbbell },
  { href: "/perfil", label: "Perfil", icon: CircleUserRound },
];

/** Barra inferior en el celular; en pantallas grandes va dentro del encabezado. */
export function Nav() {
  const path = usePathname();
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-chrome-line bg-chrome pb-[env(safe-area-inset-bottom)] sm:static sm:border-0 sm:bg-transparent sm:pb-0"
    >
      <ul className="mx-auto grid max-w-3xl grid-cols-4 sm:flex sm:gap-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href === "/" ? "/" : `${href}/`}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center gap-1 min-h-14 justify-center px-2 pt-2 pb-1.5 text-xs font-semibold transition-colors sm:flex-row sm:gap-1.5 sm:rounded-full sm:px-3 sm:py-1.5 sm:text-sm ${
                  active ? "text-chrome-gold" : "text-chrome-muted hover:text-chrome-ink"
                }`}
              >
                {active && <span className="absolute top-0 h-[2px] w-8 rounded-full bg-chrome-gold sm:hidden" aria-hidden />}
                <Icon size={21} strokeWidth={active ? 2 : 1.5} aria-hidden className="sm:h-4 sm:w-4" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
