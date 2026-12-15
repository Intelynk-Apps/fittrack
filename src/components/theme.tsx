"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import {
  ACCENT_EVENT, applyAccent, applyTheme, readAccent, readThemePreference, resolveTheme, setAccent, setThemePreference, THEME_EVENT,
  type Accent, type ThemePreference,
} from "@/lib/theme";

export function useThemePreference(): ThemePreference | null {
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

export function useAccent(): Accent | null {
  const [accent, setState] = useState<Accent | null>(null);
  useEffect(() => {
    const current = readAccent();
    setState(current);
    applyAccent(current);
    const onChange = (e: Event) => setState((e as CustomEvent<Accent>).detail);
    window.addEventListener(ACCENT_EVENT, onChange);
    return () => window.removeEventListener(ACCENT_EVENT, onChange);
  }, []);
  return accent;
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
      className="flex h-11 w-11 items-center justify-center rounded-full text-chrome-muted transition-colors hover:bg-chrome-line hover:text-chrome-gold"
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

const ACCENTS: { value: Accent; label: string; chrome: string; accent: string }[] = [
  { value: "oro", label: "Grafito y oro", chrome: "#1b1f26", accent: "#c9a55a" },
  { value: "rosa", label: "Rosa", chrome: "#541b3d", accent: "#f391bd" },
];

const optionClass = (active: boolean) =>
  `flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-3 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${
    active ? "border-ink text-ink" : "border-line text-muted hover:border-line-strong hover:text-ink"
  }`;

/** Selector de Perfil → Apariencia: estilo de color y modo claro/oscuro. */
export function ThemeSetting() {
  const pref = useThemePreference();
  const accent = useAccent();
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm text-muted">Estilo</legend>
        <div className="grid grid-cols-2 gap-2">
          {ACCENTS.map((a) => (
            <label key={a.value} className={optionClass(accent === a.value)}>
              <input type="radio" name="accent" value={a.value} checked={accent === a.value} onChange={() => setAccent(a.value)} className="sr-only" />
              <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full" style={{ background: a.chrome }} aria-hidden>
                <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: a.accent }} />
              </span>
              {a.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm text-muted">Modo</legend>
        <div className="grid grid-cols-3 gap-2">
          {OPTIONS.map(({ value, label, icon: Icon }) => {
            const active = pref === value;
            return (
              <label key={value} className={`${optionClass(active)} flex-col justify-center gap-1.5 text-center`}>
                <input type="radio" name="theme" value={value} checked={active} onChange={() => setThemePreference(value)} className="sr-only" />
                <Icon size={20} strokeWidth={1.5} aria-hidden className={active ? "text-mark" : ""} />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
