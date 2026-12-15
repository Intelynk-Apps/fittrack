"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Hoja que sube desde abajo en el celular y queda centrada en pantallas grandes.
 * Es un <dialog> modal: atrapa el foco, Escape la cierra y el fondo no se mueve.
 */
export function Sheet({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        // Un toque en el fondo oscuro (fuera de la hoja) la cierra.
        if (e.target === e.currentTarget) onClose();
      }}
      className="sheet fixed inset-x-0 top-auto bottom-0 m-0 max-h-[88dvh] w-full max-w-none overflow-hidden rounded-t-3xl border-0 bg-canvas p-0 text-ink shadow-[0_-12px_40px_-16px_rgb(0_0_0/0.45)] backdrop:bg-black/45 sm:inset-0 sm:m-auto sm:max-h-[80dvh] sm:max-w-lg sm:rounded-3xl"
    >
      {open && (
        <div className="flex max-h-[inherit] flex-col">
          <header className="flex items-center justify-between gap-3 px-5 pt-3 pb-1">
            <span className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-line-strong sm:hidden" aria-hidden />
            <h2 className="pt-2 text-lg font-extrabold tracking-tight">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Cerrar" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-sunken hover:text-ink">
              <X size={20} strokeWidth={1.75} aria-hidden />
            </button>
          </header>
          <div className="overflow-y-auto overscroll-contain px-5 pt-2 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">{children}</div>
        </div>
      )}
    </dialog>
  );
}
