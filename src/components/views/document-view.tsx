"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DOCUMENT_LABEL, downloadDocument, type DocumentKind } from "@/lib/data/documents";
import { useLiveQuery } from "@/lib/data/live";
import { QueryState } from "./query-state";

const PdfViewer = dynamic(() => import("@/components/documents/pdf-viewer").then((m) => m.PdfViewer), {
  ssr: false,
  loading: () => <p role="status" className="py-10 text-center text-sm text-slate-400">Abriendo PDF…</p>,
});

export function DocumentView() {
  const kind: DocumentKind = useSearchParams().get("tipo") === "rutina" ? "rutina" : "dieta";
  const query = useLiveQuery(`pdf:${kind}`, () => downloadDocument(kind));
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!query.data) return;
    const u = URL.createObjectURL(query.data);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [query.data]);

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <Link href={kind === "rutina" ? "/gym/" : "/perfil/"} className="text-sm text-emerald-700 hover:underline">‹ Volver</Link>
        <h1 className="text-lg font-bold">{DOCUMENT_LABEL[kind]}</h1>
        {url ? (
          <a href={url} target="_blank" rel="noreferrer" className="text-sm text-emerald-700 hover:underline">Abrir en otra pestaña</a>
        ) : <span />}
      </div>
      {query.error ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Aún no has subido tu PDF de {DOCUMENT_LABEL[kind].toLowerCase()}.{" "}
          <Link href={kind === "rutina" ? "/gym/" : "/perfil/"} className="text-emerald-700 underline">Subirlo</Link>
        </div>
      ) : (
        <>
          <QueryState query={query} />
          {query.data && <PdfViewer blob={query.data} />}
        </>
      )}
    </>
  );
}
