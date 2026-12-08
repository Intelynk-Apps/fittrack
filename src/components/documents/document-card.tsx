"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { deleteDocument, DOCUMENT_LABEL, getDocumentInfo, uploadDocument, type DocumentKind } from "@/lib/data/documents";
import { deleteDietPlan, readDietPdf } from "@/lib/data/diet-plan";
import { planSummary } from "@/lib/domain/diet-plan";
import { useLiveQuery } from "@/lib/data/live";
import { toast } from "../toast";
import { buttonClass, ghostButtonClass } from "../ui";

const HINT: Record<DocumentKind, string> = {
  dieta: "Sube el PDF de tu plan de alimentación: la app lo lee y te muestra en Hoy lo que te toca cada día.",
  rutina: "Sube el PDF de tu rutina del gimnasio (además puedes crear rutinas abajo para medir tu progreso).",
};

/** Subir, reemplazar, ver o borrar el PDF de dieta o rutina. */
export function DocumentCard({ kind }: { kind: DocumentKind }) {
  const info = useLiveQuery(`doc:${kind}`, () => getDocumentInfo(kind));
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<false | "upload" | "read" | "delete">(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy("upload");
    const r = await uploadDocument(kind, file);
    if (input.current) input.current.value = "";
    if (!r.ok) {
      setBusy(false);
      toast(r.error, "error");
      return;
    }
    if (kind !== "dieta") {
      setBusy(false);
      toast(`${DOCUMENT_LABEL[kind]} actualizada`);
      return;
    }
    // La dieta se lee para mostrar lo que toca cada día.
    setBusy("read");
    const read = await readDietPdf(file);
    setBusy(false);
    toast(read.ok ? planSummary(read.plan) : read.error, read.ok ? "ok" : "error");
  }

  async function onDelete() {
    const extra = kind === "dieta" ? " También se borra tu plan por día." : "";
    if (!window.confirm(`¿Borrar el PDF de ${DOCUMENT_LABEL[kind].toLowerCase()}?${extra}`)) return;
    setBusy("delete");
    try {
      await deleteDocument(kind);
      if (kind === "dieta") await deleteDietPlan();
      toast("PDF eliminado");
    } catch {
      toast("No se pudo borrar", "error");
    } finally {
      setBusy(false);
    }
  }

  const doc = info.data;
  return (
    <div className="space-y-3">
      <input
        ref={input}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        aria-label={`Subir PDF de ${DOCUMENT_LABEL[kind].toLowerCase()}`}
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      {info.loading && info.data === undefined ? (
        <p className="text-sm text-slate-400">Cargando…</p>
      ) : doc ? (
        <>
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className="text-2xl" aria-hidden>📄</span>
            <div className="min-w-0 flex-1 text-sm">
              <div className="font-medium">{kind}.pdf</div>
              <div className="text-xs text-slate-500">
                {doc.updatedAt ? `Actualizado ${new Date(doc.updatedAt).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" })}` : ""}
                {doc.sizeBytes ? ` · ${doc.sizeBytes < 1024 * 1024 ? `${Math.max(1, Math.round(doc.sizeBytes / 1024))} KB` : `${(doc.sizeBytes / 1024 / 1024).toFixed(1)} MB`}` : ""}
              </div>
            </div>
            <Link href={`/documento/?tipo=${kind}`} className={buttonClass}>Ver</Link>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" disabled={busy !== false} onClick={() => input.current?.click()} className={ghostButtonClass}>
              {busy === "read" ? "Leyendo tu dieta…" : busy === "upload" ? "Subiendo…" : "Reemplazar"}
            </button>
            <button type="button" disabled={busy !== false} onClick={onDelete} className={`${ghostButtonClass} text-rose-700`}>Borrar</button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-slate-500">{HINT[kind]}</p>
          <button type="button" disabled={busy !== false} onClick={() => input.current?.click()} className={`${buttonClass} w-full`}>
            {busy === "read" ? "Leyendo tu dieta…" : busy ? "Subiendo…" : "📤 Subir PDF (máx. 10 MB)"}
          </button>
        </>
      )}
    </div>
  );
}

/** Enlace compacto para abrir el PDF si existe (pantalla Hoy / Gym). */
export function DocumentLink({ kind }: { kind: DocumentKind }) {
  const info = useLiveQuery(`doc:${kind}`, () => getDocumentInfo(kind));
  if (!info.data) return null;
  return (
    <Link href={`/documento/?tipo=${kind}`} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
      📄 {DOCUMENT_LABEL[kind]}
    </Link>
  );
}
