"use client";

import { useState, type FormEvent } from "react";
import { appUrl, supabase } from "@/lib/supabase";
import { buttonClass, inputClass } from "../ui";

type Mode = "login" | "signup" | "reset";

const TITLES: Record<Mode, string> = {
  login: "Entrar",
  signup: "Crear cuenta",
  reset: "Recuperar contraseña",
};

function translate(message: string): string {
  if (/invalid login credentials/i.test(message)) return "Correo o contraseña incorrectos";
  if (/email not confirmed/i.test(message)) return "Confirma tu correo: revisa el enlace que te enviamos";
  if (/already registered|already been registered/i.test(message)) return "Ese correo ya tiene cuenta. Entra o recupera tu contraseña";
  if (/password should be at least/i.test(message)) return "La contraseña debe tener al menos 8 caracteres";
  if (/rate limit|too many/i.test(message)) return "Demasiados intentos. Espera unos minutos";
  if (/signups not allowed/i.test(message)) return "El registro de cuentas nuevas está desactivado";
  return message;
}

export function LoginScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setError(translate(error.message));
      } else if (mode === "signup") {
        if (password.length < 8) {
          setError("La contraseña debe tener al menos 8 caracteres");
          return;
        }
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: appUrl() } });
        if (error) setError(translate(error.message));
        else if (!data.session) setNotice("Te enviamos un correo para confirmar tu cuenta. Ábrelo y después entra aquí.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: appUrl() });
        if (error) setError(translate(error.message));
        else setNotice("Si el correo tiene cuenta, te llegará un enlace para crear una contraseña nueva.");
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
    setNotice(null);
  };

  return (
    <div className="mx-auto max-w-sm pt-8">
      <div className="mb-6 text-center">
        <div className="text-4xl" aria-hidden>🥗💪</div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-emerald-700">FitTrack</h1>
        <p className="text-sm text-slate-500">Dieta, calorías y ejercicio en segundos</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">{TITLES[mode]}</h2>
        <label className="block text-sm">
          <span className="text-slate-600">Correo</span>
          <input name="email" type="email" required autoComplete="email" className={inputClass} />
        </label>
        {mode !== "reset" && (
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
        )}
        {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        {notice && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{notice}</p>}
        <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>
          {pending ? "Un momento…" : TITLES[mode]}
        </button>
        <div className="flex justify-between text-sm">
          {mode === "login" ? (
            <>
              <button type="button" onClick={() => switchTo("signup")} className="text-emerald-700 hover:underline">Crear cuenta</button>
              <button type="button" onClick={() => switchTo("reset")} className="text-slate-500 hover:underline">¿Olvidaste tu contraseña?</button>
            </>
          ) : (
            <button type="button" onClick={() => switchTo("login")} className="text-emerald-700 hover:underline">Ya tengo cuenta: entrar</button>
          )}
        </div>
      </form>
    </div>
  );
}
