import { supabase } from "../supabase";
import { notifyDataChanged } from "./live";

/** PDFs privados del usuario en el bucket "documents": <user_id>/<tipo>.pdf */
export type DocumentKind = "dieta" | "rutina";

export const DOCUMENT_LABEL: Record<DocumentKind, string> = { dieta: "Mi dieta", rutina: "Mi rutina" };
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

const BUCKET = "documents";

async function userId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error("Tu sesión expiró, vuelve a entrar");
  return id;
}

const pathFor = (uid: string, kind: DocumentKind) => `${uid}/${kind}.pdf`;

export interface DocumentInfo {
  kind: DocumentKind;
  updatedAt: string | null;
  sizeBytes: number | null;
}

/** null si el usuario aún no ha subido ese documento. */
export async function getDocumentInfo(kind: DocumentKind): Promise<DocumentInfo | null> {
  const uid = await userId();
  const { data, error } = await supabase.storage.from(BUCKET).list(uid, { search: `${kind}.pdf` });
  if (error) throw new Error(error.message);
  const file = data.find((f) => f.name === `${kind}.pdf`);
  if (!file) return null;
  const size = (file.metadata as { size?: number } | null)?.size ?? null;
  return { kind, updatedAt: file.updated_at ?? file.created_at ?? null, sizeBytes: size };
}

export function validatePdf(file: File): string | null {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "El archivo debe ser PDF";
  if (file.size > MAX_PDF_BYTES) return "El PDF pesa más de 10 MB";
  if (file.size === 0) return "El archivo está vacío";
  return null;
}

export async function uploadDocument(kind: DocumentKind, file: File): Promise<{ ok: true } | { ok: false; error: string }> {
  const invalid = validatePdf(file);
  if (invalid) return { ok: false, error: invalid };
  try {
    const uid = await userId();
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(pathFor(uid, kind), file, { upsert: true, contentType: "application/pdf", cacheControl: "0" });
    if (error) return { ok: false, error: "No se pudo subir el PDF. Intenta de nuevo" };
    notifyDataChanged();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "No se pudo subir el PDF" };
  }
}

export async function deleteDocument(kind: DocumentKind): Promise<void> {
  const uid = await userId();
  const { error } = await supabase.storage.from(BUCKET).remove([pathFor(uid, kind)]);
  if (error) throw new Error(error.message);
  notifyDataChanged();
}

/** Descarga el PDF (privado) como Blob para mostrarlo dentro de la app. */
export async function downloadDocument(kind: DocumentKind): Promise<Blob> {
  const uid = await userId();
  const { data, error } = await supabase.storage.from(BUCKET).download(pathFor(uid, kind));
  if (error || !data) throw new Error("No se pudo abrir el PDF");
  return data;
}
