import type { LiveQuery } from "@/lib/data/live";

/** Estado de carga / error común a las vistas. Devuelve null cuando hay datos. */
export function QueryState<T>({ query }: { query: LiveQuery<T> }) {
  if (query.data !== undefined) return null;
  if (query.error) {
    return (
      <div role="alert" className="rounded-xl border border-bad/40 bg-bad-soft p-4 text-sm text-bad">
        No se pudieron cargar los datos ({query.error}). Revisa tu conexión y recarga la página.
      </div>
    );
  }
  return <div role="status" className="py-16 text-center text-sm text-muted">Cargando…</div>;
}
