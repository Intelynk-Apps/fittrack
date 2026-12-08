import type { LiveQuery } from "@/lib/data/live";

/** Estado de carga / error común a las vistas. Devuelve null cuando hay datos. */
export function QueryState<T>({ query }: { query: LiveQuery<T> }) {
  if (query.data !== undefined) return null;
  if (query.error) {
    return (
      <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
        No se pudieron cargar los datos: {query.error}
      </div>
    );
  }
  return <div role="status" className="py-16 text-center text-sm text-slate-400">Cargando…</div>;
}
