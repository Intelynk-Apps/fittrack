"use client";

import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { buttonClass, inputClass } from "../ui";
import { toast } from "../toast";

/** Se muestra al abrir el enlace de "recuperar contraseña". */
export function NewPasswordScreen({ onDone }: { onDone: () => void }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    if (password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres");
    setPending(true);
    const { error } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (error) return setError(error.message);
    toast("Contraseña actualizada");
    onDone();
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-sm space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h1 className="text-lg font-bold">Nueva contraseña</h1>
      <input name="password" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>Guardar</button>
    </form>
  );
}
