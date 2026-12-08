"use client";

import { useEffect, useState } from "react";

type Toast = { id: number; text: string; tone: "ok" | "error" };
const EVENT = "fittrack:toast";

export function toast(text: string, tone: Toast["tone"] = "ok") {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { text, tone } }));
}

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    let next = 0;
    const onToast = (e: Event) => {
      const { text, tone } = (e as CustomEvent<Omit<Toast, "id">>).detail;
      const id = ++next;
      setItems((list) => [...list.slice(-2), { id, text, tone }]);
      setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 2500);
    };
    window.addEventListener(EVENT, onToast);
    return () => window.removeEventListener(EVENT, onToast);
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 sm:bottom-6">
      {items.map((t) => (
        <div
          key={t.id}
          className={`rounded-full px-4 py-2 text-sm font-medium shadow-lg ${
            t.tone === "ok" ? "bg-slate-900 text-white" : "bg-rose-600 text-white"
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}
