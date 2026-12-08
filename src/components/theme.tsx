"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { applyTheme, readThemePreference, resolveTheme, setThemePreference, THEME_EVENT, type ThemePreference } from "@/lib/theme";

function useThemePreference(): ThemePreference | null {
  const [pref, setPref] = useState<ThemePreference | null>(null);
  useEffect(() => {
    const current = readThemePreference();
    setPref(current);
    applyTheme(current);
    const onChange = (e: Event) => setPref((e as CustomEvent<ThemePreference>).detail);
    // Si sigue al sistema, cambia cuando el sistema cambia.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystem = () => readThemePreference() === "system" && applyTheme("system");
    window.addEventListener(THEME_EVENT, onChange);
    media.addEventListener("change", onSystem);
    return () => {
      window.removeEventListener(THEME_EVENT, onChange);
      media.removeEventListener("change", onSystem);
    };
  }, []);
  return pref;
}

/** Botón del encabezado: alterna entre claro y oscuro. */
export function ThemeToggle() {
  const pref = useThemePreference();
  if (!pref) return <span className="h-9 w-9" aria-hidden />;
  const dark = resolveTheme(pref) === "dark";
  return (
    <button
      type="button"
      onClick={() => setThemePreference(dark ? "light" : "dark")}
      aria-label={dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
      title={dark ? "Tema claro" : "Tema oscuro"}
      className="flex h-9 w-9 items-center justify-center rounded-full text-chrome-muted transition-colors hover:bg-chrome-line hover:text-chrome-gold"
    >
      {dark ? <Sun size={18} strokeWidth={1.75} aria-hidden /> : <Moon size={18} strokeWidth={1.75} aria-hidden />}
    </button>
  );
}

const OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Oscuro", icon: Moon },
  { value: "system", label: "Como el sistema", icon: Monitor },
];

/** Selector de Perfil → Apariencia. */
export function ThemeSetting() {
  const pref = useThemePreference();
  return (
    <fieldset>
      <legend className="sr-only">Tema</legend>
      <div className="grid grid-cols-3 gap-2">
        {OPTIONS.map(({ value, label, icon: Icon }) => {
          const active = pref === value;
          return (
            <label
              key={value}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${
                active ? "border-gold bg-gold-soft text-ink" : "border-line text-muted hover:border-line-strong hover:text-ink"
              }`}
            >
              <input type="radio" name="theme" value={value} checked={active} onChange={() => setThemePreference(value)} className="sr-only" />
              <Icon size={20} strokeWidth={1.5} aria-hidden className={active ? "text-gold-ink" : ""} />
              {label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
