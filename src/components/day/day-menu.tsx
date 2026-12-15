"use client";

import { Ellipsis } from "lucide-react";
import { useState } from "react";
import { DocumentLink } from "../documents/document-card";
import { Sheet } from "../sheet";
import { DayDetails } from "./day-details";

/** «⋯» del día: notas, objetivo solo para este día y la dieta en PDF. */
export function DayMenu({ date, notes, targetKcal }: { date: string; notes: string; targetKcal: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Notas y objetivo del día"
        aria-haspopup="dialog"
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
      >
        <Ellipsis size={22} strokeWidth={2} aria-hidden />
        {notes && <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-mark" aria-hidden />}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Este día">
        <DayDetails key={`${date}-${targetKcal}-${notes}`} date={date} notes={notes} targetKcal={targetKcal} onSaved={() => setOpen(false)} />
        <div className="mt-4 -ml-1">
          <DocumentLink kind="dieta" />
        </div>
      </Sheet>
    </>
  );
}
