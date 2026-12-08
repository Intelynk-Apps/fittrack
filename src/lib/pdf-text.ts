import type { PdfTextItem } from "./domain/diet-plan";

type PdfJs = typeof import("pdfjs-dist/legacy/build/pdf.mjs");
let loader: Promise<PdfJs> | null = null;

/** Carga pdf.js una sola vez (se descarga solo cuando hace falta). */
export function loadPdfjs(): Promise<PdfJs> {
  loader ??= import("pdfjs-dist/legacy/build/pdf.mjs").then((pdfjs) => {
    if (typeof window !== "undefined") {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
    }
    return pdfjs;
  });
  return loader;
}

/** Texto del PDF con su posición (y medida desde arriba de cada página). */
export async function extractPdfText(data: Uint8Array): Promise<PdfTextItem[]> {
  const pdfjs = await loadPdfjs();
  const task = pdfjs.getDocument({ data });
  try {
    const pdf = await task.promise;
    const items: PdfTextItem[] = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const { height } = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      for (const it of content.items) {
        if (!("str" in it) || !it.str.trim()) continue;
        items.push({ str: it.str, x: it.transform[4], y: height - it.transform[5], width: it.width, height: Math.abs(it.transform[3]) || it.height, page: p });
      }
    }
    return items;
  } finally {
    await task.destroy();
  }
}
