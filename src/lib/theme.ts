/** Tema elegido por el usuario: claro, oscuro o el del sistema. Se guarda en este dispositivo. */
export type ThemePreference = "system" | "light" | "dark";

export const THEME_KEY = "fittrack-theme";
export const THEME_EVENT = "fittrack:theme";
/** Paleta de acento: oro (la original) o rosa. */
export type Accent = "oro" | "rosa";
export const ACCENT_KEY = "fittrack-accent";
export const ACCENT_EVENT = "fittrack:accent";
const CHROME: Record<Accent, { light: string; dark: string }> = {
  oro: { light: "#1b1f26", dark: "#12151a" },
  rosa: { light: "#f9d6e5", dark: "#2a0b1d" },
};

export function readThemePreference(): ThemePreference {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

export function resolveTheme(pref: ThemePreference): "light" | "dark" {
  if (pref !== "system") return pref;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(pref: ThemePreference) {
  const theme = resolveTheme(pref);
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", CHROME[readAccent()][theme]);
}

export function setThemePreference(pref: ThemePreference) {
  try {
    if (pref === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch {
    /* modo privado: se aplica solo en esta visita */
  }
  applyTheme(pref);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: pref }));
}

export function readAccent(): Accent {
  try {
    return localStorage.getItem(ACCENT_KEY) === "rosa" ? "rosa" : "oro";
  } catch {
    return "oro";
  }
}

export function applyAccent(accent: Accent) {
  if (accent === "oro") delete document.documentElement.dataset.accent;
  else document.documentElement.dataset.accent = accent;
  applyTheme(readThemePreference());
}

export function setAccent(accent: Accent) {
  try {
    if (accent === "oro") localStorage.removeItem(ACCENT_KEY);
    else localStorage.setItem(ACCENT_KEY, accent);
  } catch {
    /* modo privado */
  }
  applyAccent(accent);
  window.dispatchEvent(new CustomEvent(ACCENT_EVENT, { detail: accent }));
}

/** Se ejecuta antes de pintar la página para que no parpadee el tema equivocado. */
export const THEME_BOOT_SCRIPT = `(function(){try{var p=localStorage.getItem("${THEME_KEY}");var d=p==="dark"||(p!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);var h=document.documentElement;if(d)h.classList.add("dark");if(localStorage.getItem("${ACCENT_KEY}")==="rosa")h.dataset.accent="rosa"}catch(e){}})();`;
