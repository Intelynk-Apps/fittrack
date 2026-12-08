"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Muestra un PDF página por página con pdf.js (funciona igual en celular y
 * computadora; un <iframe> con PDF no se ve en muchos celulares).
 */
export function PdfViewer({ blob }: { blob: Blob }) {
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [pages, setPages] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
        const task = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) });
        destroy = () => void task.destroy();
        const pdf = await task.promise;
        if (cancelled || !container.current) return;
        setPages(pdf.numPages);
        container.current.replaceChildren();
        const width = container.current.clientWidth;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          if (cancelled) return;
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: (width / base.width) * ratio });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.style.width = "100%";
          canvas.className = "rounded-lg border border-slate-200 bg-white shadow-sm";
          canvas.setAttribute("aria-label", `Página ${i} de ${pdf.numPages}`);
          canvas.setAttribute("role", "img");
          container.current.appendChild(canvas);
          await page.render({ canvas, viewport }).promise;
          if (i === 1) setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [blob]);

  return (
    <div>
      {status === "loading" && <p role="status" className="py-10 text-center text-sm text-slate-400">Abriendo PDF…</p>}
      {status === "error" && (
        <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          No se pudo mostrar el PDF aquí. Usa «Abrir en otra pestaña».
        </p>
      )}
      {status === "ready" && pages > 1 && <p className="mb-2 text-xs text-slate-500">{pages} páginas</p>}
      <div ref={container} className="space-y-3" />
    </div>
  );
}
