"use client";

import { ChevronLeft, ExternalLink } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DOCUMENT_LABEL, downloadDocument, type DocumentKind } from "@/lib/data/documents";
import { useLiveQuery } from "@/lib/data/live";
import { QueryState } from "./query-state";

const PdfViewer = dynamic(() => import("@/components/documents/pdf-viewer").then((m) => m.PdfViewer), {
  ssr: false,
  loading: () => <p role="status" className="py-10 text-center text-sm text-muted">Abriendo PDF…</p>,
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
      <div className="flex items-end justify-between gap-3">
        <div>
          <Link href={kind === "rutina" ? "/gym/" : "/perfil/"} className="-ml-1 inline-flex items-center gap-0.5 text-sm text-muted hover:text-gold-ink">
            <ChevronLeft size={16} aria-hidden />
            {kind === "rutina" ? "Gym" : "Perfil"}
          </Link>
          <h1 className="font-display text-[28px] leading-tight font-extrabold tracking-tight text-ink">{DOCUMENT_LABEL[kind]}</h1>
        </div>
        {url && (
          <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 pb-1 text-sm font-medium text-gold-ink hover:underline">
            Abrir aparte
            <ExternalLink size={14} aria-hidden />
          </a>
        )}
      </div>
      {query.error ? (
        <div className="rounded-xl border border-line bg-surface p-4 text-sm text-muted">
          Aún no has subido tu PDF de {DOCUMENT_LABEL[kind].toLowerCase()}.{" "}
          <Link href={kind === "rutina" ? "/gym/" : "/perfil/"} className="font-medium text-gold-ink underline">Súbelo aquí</Link>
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
