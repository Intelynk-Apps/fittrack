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

/** undefined = cargando, null = sin sesión */
const SessionContext = createContext<Session | null | undefined>(undefined);

export function useAuth(): AuthState {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useAuth debe usarse con sesión iniciada");
  return { session, username: displayName(session.user), signOut: async () => void (await supabase.auth.signOut()) };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

/** Muestra solo con sesión iniciada (por ejemplo, la navegación). */
export function SignedIn({ children }: { children: ReactNode }) {
  return useContext(SessionContext) ? <>{children}</> : null;
}

/** Muestra el login si no hay sesión; si la hay, renderiza la app. */
export function AuthGate({ children }: { children: ReactNode }) {
  const session = useContext(SessionContext);
  if (session === undefined) {
    return <div className="py-24 text-center text-sm text-muted" role="status">Cargando…</div>;
  }
  if (!session) return <main id="contenido" className="px-4 pb-10"><LoginScreen /></main>;
  return <>{children}</>;
}

export function UserMenu() {
  const session = useContext(SessionContext);
  if (!session) return null;
  const name = displayName(session.user);
  return (
    <Link
      href="/perfil/"
      title="Tu perfil"
      aria-label={`Tu perfil, ${name}`}
      className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-chrome-line"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-chrome-gold/60 font-display text-sm font-extrabold text-chrome-gold" aria-hidden>
        {name.slice(0, 1).toUpperCase()}
      </span>
    </Link>
  );
}
