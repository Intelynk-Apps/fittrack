"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Hoy", icon: "📝" },
  { href: "/semana", label: "Semana", icon: "📅" },
  { href: "/resumen", label: "Resumen", icon: "📊" },
  { href: "/gym", label: "Gym", icon: "🏋️" },
  { href: "/perfil", label: "Perfil", icon: "👤" },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur sm:static sm:border-0 sm:bg-transparent">
      <ul className="mx-auto grid max-w-3xl grid-cols-5 sm:flex sm:gap-1">
        {LINKS.map((l) => {
          const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href === "/" ? "/" : `${l.href}/`}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 px-3 py-2 text-xs font-medium sm:flex-row sm:gap-1.5 sm:rounded-lg sm:text-sm ${
                  active ? "text-emerald-700 sm:bg-emerald-50" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <span aria-hidden>{l.icon}</span>
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
