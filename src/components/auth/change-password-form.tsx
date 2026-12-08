"use client";

import { useRef, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "../toast";
import { ghostButtonClass, inputClass } from "../ui";

/** Sin correo real no hay "olvidé mi contraseña": se cambia aquí con la sesión iniciada. */
export function ChangePasswordForm() {
  const ref = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const current = String(fd.get("current") ?? "");
    const password = String(fd.get("password") ?? "");
    setError(null);
    if (!current) return setError("Escribe tu contraseña actual");
    if (password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres");
    if (password !== String(fd.get("confirm") ?? "")) return setError("Las contraseñas no coinciden");
    setPending(true);
    // Confirmar la contraseña actual: así nadie con tu sesión abierta puede cambiarla.
    const { data: session } = await supabase.auth.getSession();
    const email = session.session?.user.email;
    const check = email ? await supabase.auth.signInWithPassword({ email, password: current }) : { error: new Error("sin sesión") };
    if (check.error) {
      setPending(false);
      return setError("La contraseña actual no es correcta");
    }
    const { error } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (error) return setError(/same/i.test(error.message) ? "Es igual a la contraseña actual" : "No se pudo cambiar. Intenta de nuevo");
    ref.current?.reset();
    toast("Contraseña actualizada");
  }

  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-2">
      <input name="current" type="password" required autoComplete="current-password" placeholder="Contraseña actual" className={inputClass} aria-label="Contraseña actual" />
      <div className="grid grid-cols-2 gap-2">
        <input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="Nueva contraseña" className={inputClass} aria-label="Nueva contraseña" />
        <input name="confirm" type="password" required minLength={8} autoComplete="new-password" placeholder="Repítela" className={inputClass} aria-label="Repite la nueva contraseña" />
      </div>
      {error && <p role="alert" className="rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad">{error}</p>}
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className={ghostButtonClass}>{pending ? "Guardando…" : "Cambiar contraseña"}</button>
      </div>
    </form>
  );
}
