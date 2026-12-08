"use client";

import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { normalizeUsername, USERNAME_HINT, usernameError, usernameToEmail } from "@/lib/username";
import { buttonClass, inputClass } from "../ui";

type Mode = "login" | "signup";

const TITLES: Record<Mode, string> = { login: "Entrar", signup: "Crear cuenta" };

function translate(message: string, mode: Mode): string {
  if (/invalid login credentials/i.test(message)) return "Usuario o contraseña incorrectos";
  if (/already registered|already been registered|already exists/i.test(message)) return "Ese nombre de usuario ya está en uso";
  if (/password should be at least/i.test(message)) return "La contraseña debe tener al menos 8 caracteres";
  if (/rate limit|too many/i.test(message)) return "Demasiados intentos. Espera unos minutos";
  if (/signups not allowed/i.test(message)) return "El registro de cuentas nuevas está desactivado";
  if (/email not confirmed/i.test(message)) return "La cuenta no está activa. Pide al administrador que la active";
  return mode === "signup" ? "No se pudo crear la cuenta. Intenta de nuevo" : "No se pudo entrar. Intenta de nuevo";
}

export function LoginScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const username = normalizeUsername(String(fd.get("username") ?? ""));
    const password = String(fd.get("password") ?? "");
    setError(null);

    if (mode === "signup") {
      const invalid = usernameError(username);
      if (invalid) return setError(invalid);
      if (password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres");
      if (password !== String(fd.get("confirm") ?? "")) return setError("Las contraseñas no coinciden");
    }

    setPending(true);
    try {
      const email = usernameToEmail(username);
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setError(translate(error.message, mode));
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { username } } });
        if (error) setError(translate(error.message, mode));
        // Si Supabase aún exige confirmar el correo, no habrá sesión y el correo interno no existe.
        else if (!data.session) setError("La cuenta se creó pero no está activa: en Supabase hay que desactivar \"Confirm email\"");
      }
    } catch {
      setError("Sin conexión. Intenta de nuevo");
    } finally {
      setPending(false);
    }
  }

  const switchTo = (m: Mode) => {
    setMode(m);
    setError(null);
  };

  return (
    <div className="mx-auto max-w-sm pt-8">
      <div className="mb-6 text-center">
        <div className="text-4xl" aria-hidden>🥗💪</div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-emerald-700">FitTrack</h1>
        <p className="text-sm text-slate-500">Dieta, calorías y ejercicio en segundos</p>
      </div>
      <form key={mode} onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">{TITLES[mode]}</h2>
        <label className="block text-sm">
          <span className="text-slate-600">Nombre de usuario</span>
          <input
            name="username"
            required
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={24}
            className={inputClass}
          />
          {mode === "signup" && <span className="mt-1 block text-xs text-slate-500">{USERNAME_HINT}</span>}
        </label>
        <label className="block text-sm">
          <span className="text-slate-600">Contraseña</span>
          <input
            name="password"
            type="password"
            required
            minLength={mode === "signup" ? 8 : undefined}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            className={inputClass}
          />
        </label>
        {mode === "signup" && (
          <label className="block text-sm">
            <span className="text-slate-600">Repite la contraseña</span>
            <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
          </label>
        )}
        {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>
          {pending ? "Un momento…" : TITLES[mode]}
        </button>
        <div className="text-center text-sm">
          {mode === "login" ? (
            <button type="button" onClick={() => switchTo("signup")} className="text-emerald-700 hover:underline">
              ¿No tienes cuenta? Crear una
            </button>
          ) : (
            <button type="button" onClick={() => switchTo("login")} className="text-emerald-700 hover:underline">
              Ya tengo cuenta: entrar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
