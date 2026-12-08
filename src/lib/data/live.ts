"use client";

import { useEffect, useRef, useState } from "react";

const EVENT = "fittrack:data-changed";

/** Avisa a las vistas abiertas que los datos cambiaron. */
export function notifyDataChanged() {
  window.dispatchEvent(new Event(EVENT));
}

export interface LiveQuery<T> {
  data: T | undefined;
  error: string | null;
  loading: boolean;
}

/**
 * Carga datos y los vuelve a cargar cuando cambia `key` o tras cualquier mutación.
 * Conserva los datos anteriores mientras recarga para evitar parpadeos.
 */
export function useLiveQuery<T>(key: string, fetcher: () => Promise<T>): LiveQuery<T> {
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<LiveQuery<T>>({ data: undefined, error: null, loading: true });

  useEffect(() => {
    const onChange = () => setVersion((v) => v + 1);
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true }));
    fetcherRef
      .current()
      .then((data) => !cancelled && setState({ data, error: null, loading: false }))
      .catch((e: unknown) => {
        if (cancelled) return;
        const message = e instanceof Error ? e.message : "No se pudieron cargar los datos";
        setState((s) => ({ ...s, error: message, loading: false }));
      });
    return () => {
      cancelled = true;
    };
  }, [key, version]);

  return state;
}
