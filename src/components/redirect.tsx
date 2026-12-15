"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

/** Las direcciones viejas (/semana, /resumen) llevan a la nueva, conservando la fecha. */
export function Redirect({ to }: { to: string }) {
  const router = useRouter();
  const fecha = useSearchParams().get("fecha");
  useEffect(() => {
    const sep = to.includes("?") ? "&" : "?";
    router.replace(fecha ? `${to}${sep}fecha=${encodeURIComponent(fecha)}` : to);
  }, [router, to, fecha]);
  return <p role="status" className="py-16 text-center text-sm text-muted">Abriendo Progreso…</p>;
}
