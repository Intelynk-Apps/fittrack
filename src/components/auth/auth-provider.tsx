"use client";

import type { Session } from "@supabase/supabase-js";
import Link from "next/link";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { displayName } from "@/lib/username";
import { LoginScreen } from "./login-screen";

interface AuthState {
  session: Session;
  username: string;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthGate>");
  return ctx;
}

/** Muestra el login si no hay sesión; si la hay, renderiza la app. */
export function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return <div className="py-24 text-center text-sm text-slate-400" role="status">Cargando…</div>;
  }
  if (!session) return <main className="px-4 pb-10"><LoginScreen /></main>;

  return (
    <AuthContext.Provider
      value={{ session, username: displayName(session.user), signOut: async () => void (await supabase.auth.signOut()) }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function UserMenu() {
  const ctx = useContext(AuthContext);
  if (!ctx) return null;
  return (
    <div className="flex items-center gap-2 text-xs text-slate-500">
      <Link href="/perfil/" className="max-w-32 truncate font-medium text-slate-700 hover:underline">👤 {ctx.username}</Link>
      <button type="button" onClick={ctx.signOut} className="rounded-lg border border-slate-200 px-2 py-1 hover:bg-slate-100">
        Salir
      </button>
    </div>
  );
}
