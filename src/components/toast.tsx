"use client";

import { CircleAlert, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Toast = { id: number; text: string; tone: "ok" | "error" };
const EVENT = "fittrack:toast";

export function toast(text: string, tone: Toast["tone"] = "ok") {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { text, tone } }));
}

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  // Como popover vive en la capa superior: se ve encima de un <dialog> modal abierto.
  useEffect(() => {
    const el = ref.current;
    if (!el || !items.length || typeof el.showPopover !== "function") return;
    if (el.matches(":popover-open")) el.hidePopover();
    el.showPopover();
  }, [items]);
  useEffect(() => {
    let next = 0;
    const onToast = (e: Event) => {
      const { text, tone } = (e as CustomEvent<Omit<Toast, "id">>).detail;
      const id = ++next;
      setItems((list) => [...list.slice(-2), { id, text, tone }]);
      setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), tone === "error" ? 5000 : 2800);
    };
    window.addEventListener(EVENT, onToast);
    return () => window.removeEventListener(EVENT, onToast);
  }, []);
  return (
    <div ref={ref} popover="manual" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-auto bottom-40 z-50 m-0 flex w-auto flex-col items-center gap-2 overflow-visible border-0 bg-transparent p-0 px-4 sm:bottom-6">
      {items.map((t) => (
        <div
          key={t.id}
          className={`flex max-w-md items-start gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium shadow-[0_8px_24px_-12px_rgb(0_0_0/0.5)] ${
            t.tone === "ok" ? "border-chrome-line bg-chrome text-chrome-ink" : "border-bad/40 bg-bad-soft text-bad"
          }`}
        >
          {t.tone === "ok" ? (
            <Check size={16} strokeWidth={2} className="mt-0.5 shrink-0 text-chrome-gold" aria-hidden />
          ) : (
            <CircleAlert size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
          )}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}
