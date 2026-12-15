"use client";

import { ListChecks, Search, Star } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { addMealFromPreset } from "@/lib/data/mutations";
import { currentHour } from "@/lib/clock";
import { categoryForHour } from "@/lib/domain/calories";
import type { PlanMeal } from "@/lib/domain/diet-plan";
import type { FoodFact } from "@/lib/domain/food-facts";
import { estimateMeal } from "@/lib/domain/kcal-estimate";
import { findPlanEntry } from "@/lib/domain/plan-log";
import { registerPlanMeal, usePlanForDate } from "../diet/plan-checklist";
import { KcalLabel } from "../diet/plan-meals";
import { FoodResults, OffCredit, SelectedFood, useFoodSearch } from "../food/food-search";
import { RoutineQuickPick } from "../gym/routine-quick-pick";
import { Sheet } from "../sheet";
import { toast } from "../toast";
import { choiceClass, inputClass } from "../ui";
import { MealForm } from "./meal-form";
import { WorkoutForm } from "./workout-form";

interface Preset { id: string; name: string; calories: number; isOffPlan: boolean; icon: string; category: string | null }
interface Routine { routineName: string; durationMinutes: number; intensity: string; caloriesBurned: number | null; details: string | null }

const MODES = [
  { id: "food", label: "Comida" },
  { id: "workout", label: "Ejercicio" },
  { id: "manual", label: "A mano" },
] as const;
type Mode = (typeof MODES)[number]["id"];

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Un solo lugar para registrar: busca en frecuentes, el plan y Open Food Facts. */
export function RegisterSheet({ open, onClose, date, presets, entries, recent }: {
  open: boolean; onClose: () => void; date: string; presets: Preset[]; entries: { name: string }[]; recent: Routine[];
}) {
  const [mode, setMode] = useState<Mode>("food");
  const category = categoryForHour(currentHour());
  const close = () => {
    setMode("food");
    onClose();
  };
  return (
    <Sheet open={open} onClose={close} title="Registrar">
      <div role="tablist" aria-label="Qué registrar" className="mb-4 flex gap-2">
        {MODES.map((m) => (
          <button key={m.id} type="button" role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)} className={choiceClass(mode === m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      {mode === "food" && <FoodFinder date={date} presets={presets} entries={entries} onDone={close} />}
      {mode === "workout" && (
        <div className="space-y-6">
          <RoutineQuickPick date={date} onSaved={close} />
          <WorkoutForm date={date} recent={recent} onSaved={close} />
        </div>
      )}
      {mode === "manual" && <MealForm date={date} defaultCategory={category} onSaved={close} />}
    </Sheet>
  );
}

function FoodFinder({ date, presets, entries, onDone }: {
  date: string; presets: Preset[]; entries: { name: string }[]; onDone: () => void;
}) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<FoodFact | null>(null);
  const [pending, startTransition] = useTransition();
  const search = useFoodSearch();
  const plan = usePlanForDate(date) ?? [];
  const category = categoryForHour(currentHour());

  if (picked) {
    return <SelectedFood key={picked.code} food={picked} date={date} defaultCategory={category} onDone={onDone} onBack={() => setPicked(null)} />;
  }

  const term = norm(q.trim());
  const matches = (text: string) => !term || norm(text).includes(term);
  const pendingPlan = plan.filter((m) => !findPlanEntry(entries, m) && (matches(m.name) || m.items.some(matches)));
  // Primero los frecuentes de la comida que toca a esta hora.
  const frequent = presets
    .filter((p) => matches(p.name))
    .sort((a, b) => Number(b.category === category) - Number(a.category === category));

  const run = (fn: () => Promise<{ ok: true; message?: string } | { ok: false; error: string }>, okText: string) =>
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) return toast(r.error, "error");
      toast(r.message ?? okText);
      onDone();
    });

  const addPreset = (p: Preset) =>
    run(() => {
      const fd = new FormData();
      fd.set("date", date);
      fd.set("presetId", p.id);
      return addMealFromPreset(fd);
    }, `${p.name} registrado`);

  const addPlan = (m: PlanMeal) => run(() => registerPlanMeal(date, m, estimateMeal(m.items).kcal), `${m.name} registrado`);

  return (
    <div className="space-y-5">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          void search.run(q);
        }}
      >
        <label className="relative block">
          <span className="sr-only">Buscar comida</span>
          <Search size={18} strokeWidth={2} aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faint" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (search.results || search.error) search.reset();
            }}
            placeholder="¿Qué comiste? Avena, tacos, Coca-Cola…"
            className={`${inputClass} pl-11`}
            spellCheck={false}
            autoComplete="off"
            enterKeyHint="search"
          />
        </label>
      </form>

      {pendingPlan.length > 0 && (
        <Group title="De tu plan" icon={<ListChecks size={14} strokeWidth={2} aria-hidden />}>
          {pendingPlan.map((m, i) => (
            <Row key={`${m.name}-${i}`} disabled={pending} onClick={() => addPlan(m)} title={m.name} subtitle={m.items.join(", ")} right={<KcalLabel estimate={estimateMeal(m.items)} />} />
          ))}
        </Group>
      )}

      {frequent.length > 0 && (
        <Group title="Frecuentes" icon={<Star size={14} strokeWidth={2} aria-hidden />}>
          {frequent.slice(0, term ? 20 : 8).map((p) => (
            <Row
              key={p.id}
              disabled={pending}
              onClick={() => addPreset(p)}
              lead={<span className="w-7 text-center text-lg" aria-hidden>{p.icon}</span>}
              title={p.name}
              subtitle={p.isOffPlan ? "Fuera de plan" : undefined}
              warn={p.isOffPlan}
              right={<span className="text-sm text-muted tabular-nums"><span className="numeral font-bold text-ink-soft">{p.calories}</span> kcal</span>}
            />
          ))}
        </Group>
      )}

      {!presets.length && !term && (
        <p className="text-sm text-muted">
          Tip: guarda lo que comes seguido en{" "}
          <Link href="/perfil/?seccion=frecuentes" className="font-semibold text-gold-ink underline-offset-2 hover:underline">Alimentos frecuentes</Link>{" "}
          para registrarlo con un toque.
        </p>
      )}

      {term.length >= 2 && !search.results && (
        <button
          type="button"
          onClick={() => void search.run(q)}
          disabled={search.loading}
          className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-dashed border-line-strong px-4 text-left text-sm font-semibold text-ink transition-colors hover:bg-sunken disabled:opacity-60"
        >
          <Search size={16} strokeWidth={2} aria-hidden className={search.loading ? "animate-pulse text-gold-ink" : "text-muted"} />
          {search.loading ? "Buscando…" : <>Buscar «{q.trim()}» en Open Food Facts</>}
        </button>
      )}
      {search.error && <p role="alert" className="text-sm text-bad">{search.error}</p>}
      {search.results && (
        <Group title="Open Food Facts">
          <FoodResults results={search.results} onPick={setPicked} />
        </Group>
      )}
      {(search.results || term.length >= 2) && <OffCredit />}
    </div>
  );
}

function Group({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-1 flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted uppercase">{icon}{title}</h3>
      <div className="divide-y divide-line">{children}</div>
    </section>
  );
}

function Row({ title, subtitle, lead, right, onClick, disabled, warn }: {
  title: string; subtitle?: string; lead?: React.ReactNode; right?: React.ReactNode; onClick: () => void; disabled?: boolean; warn?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="flex min-h-14 w-full items-center gap-3 py-2 text-left transition-colors hover:bg-sunken disabled:opacity-60">
      {lead}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink">{title}</span>
        {subtitle && <span className={`block truncate text-xs ${warn ? "text-warn" : "text-muted"}`}>{subtitle}</span>}
      </span>
      {right}
    </button>
  );
}
