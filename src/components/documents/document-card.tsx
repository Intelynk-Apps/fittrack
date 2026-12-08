"use client";

import { FileText, Upload } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { deleteDocument, DOCUMENT_LABEL, getDocumentInfo, uploadDocument, type DocumentKind } from "@/lib/data/documents";
import { deleteDietPlan, readDietPdf } from "@/lib/data/diet-plan";
import { planSummary } from "@/lib/domain/diet-plan";
import { useLiveQuery } from "@/lib/data/live";
import { toast } from "../toast";
import { buttonClass, chipLinkClass, ghostButtonClass } from "../ui";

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
        <p className="text-sm text-faint">Cargando…</p>
      ) : doc ? (
        <>
          <div className="flex items-center gap-3 rounded-xl border border-line bg-sunken p-3">
            <span className="flex h-11 w-9 shrink-0 items-center justify-center rounded-md border border-gold/60 bg-surface text-gold-ink" aria-hidden>
              <FileText size={18} strokeWidth={1.5} />
            </span>
            <div className="min-w-0 flex-1 text-sm">
              <div className="font-medium text-ink">{DOCUMENT_LABEL[kind]}</div>
              <div className="text-xs text-muted">
                {[
                  doc.updatedAt && `Actualizado el ${new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" }).format(new Date(doc.updatedAt))}`,
                  doc.sizeBytes && (doc.sizeBytes < 1024 * 1024 ? `${Math.max(1, Math.round(doc.sizeBytes / 1024))} KB` : `${(doc.sizeBytes / 1024 / 1024).toFixed(1)} MB`),
                ]
                  .filter(Boolean)
                  .join(", ")}
              </div>
            </div>
            <Link href={`/documento/?tipo=${kind}`} className={buttonClass}>Abrir</Link>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" disabled={busy !== false} onClick={() => input.current?.click()} className={ghostButtonClass}>
              {busy === "read" ? "Leyendo tu dieta…" : busy === "upload" ? "Subiendo…" : "Reemplazar"}
            </button>
            <button type="button" disabled={busy !== false} onClick={onDelete} className={`${ghostButtonClass} text-bad hover:border-bad hover:text-bad`}>Borrar</button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">{HINT[kind]}</p>
          <button type="button" disabled={busy !== false} onClick={() => input.current?.click()} className={`${buttonClass} w-full`}>
            <Upload size={17} strokeWidth={2} aria-hidden />
            {busy === "read" ? "Leyendo tu dieta…" : busy ? "Subiendo…" : "Subir PDF, hasta 10\u00a0MB"}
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
    <Link href={`/documento/?tipo=${kind}`} className={chipLinkClass}>
      <FileText size={13} strokeWidth={1.75} aria-hidden />
      {DOCUMENT_LABEL[kind]}
    </Link>
  );
}
