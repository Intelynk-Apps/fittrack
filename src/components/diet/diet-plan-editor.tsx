"use client";

import { useEffect, useState } from "react";
import { getDocumentInfo } from "@/lib/data/documents";
import { deleteDietPlan, getDietPlan, rereadDietPdf, saveDietDays } from "@/lib/data/diet-plan";
import { useLiveQuery } from "@/lib/data/live";
import { today } from "@/lib/clock";
import { weekdayIndex } from "@/lib/domain/dates";
import { dayToText, planSummary, textToDay, WEEKDAYS } from "@/lib/domain/diet-plan";
import { toast } from "../toast";
import { buttonClass, ghostButtonClass, inputClass } from "../ui";
import { PlanMeals } from "./plan-meals";

const LAYOUT_TEXT = {
  table: "Leído de la tabla de tu PDF.",
  days: "Leído de las secciones por día de tu PDF.",
  "same-every-day": "Tu PDF tiene un solo menú: lo usamos para todos los días.",
  unknown: "",
} as const;

/** Plan por día en Perfil: revisar lo que se leyó del PDF y corregirlo. */
export function DietPlanEditor() {
  const query = useLiveQuery("diet-plan", getDietPlan);
  const pdf = useLiveQuery("doc:dieta", () => getDocumentInfo("dieta"));
  const [day, setDay] = useState(() => weekdayIndex(today()));
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const [alsoDays, setAlsoDays] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);

  const stored = query.data;
  const meals = stored?.plan.days[day] ?? [];

  useEffect(() => setEditing(false), [day]);

  function startEdit() {
    setText(dayToText(meals));
    setAlsoDays([]);
    setEditing(true);
  }

  async function onSave() {
    setBusy(true);
    try {
      await saveDietDays(stored?.plan ?? null, [day, ...alsoDays], textToDay(text));
      toast(alsoDays.length ? `Plan guardado para ${alsoDays.length + 1} días` : `Plan del ${WEEKDAYS[day].toLowerCase()} guardado`);
      setEditing(false);
    } catch (e) {
      toast(e instanceof Error ? e.message : "No se pudo guardar", "error");
    } finally {
      setBusy(false);
    }
  }

  async function onReread() {
    setBusy(true);
    const r = await rereadDietPdf();
    setBusy(false);
    toast(r.ok ? planSummary(r.plan) : r.error, r.ok ? "ok" : "error");
  }

  async function onClear() {
    if (!window.confirm("¿Borrar tu plan por día? El PDF no se borra.")) return;
    await deleteDietPlan();
    toast("Plan borrado");
  }

  if (query.loading && query.data === undefined) return <p className="text-sm text-slate-400">Cargando…</p>;

  return (
    <div className="space-y-3">
      {!stored && (
        <p className="text-sm text-slate-500">
          {pdf.data
            ? "Aún no leemos tu PDF de dieta. Tócalo abajo para ver aquí lo que te toca cada día."
            : "Sube tu dieta en PDF arriba y la app la leerá para mostrarte lo que te toca cada día. También puedes escribirla a mano."}
        </p>
      )}
      {stored && LAYOUT_TEXT[stored.plan.layout] && stored.source === "pdf" && (
        <p className="text-xs text-slate-500">{LAYOUT_TEXT[stored.plan.layout]} Revisa cada día y corrígelo si algo no quedó bien.</p>
      )}

      <div role="tablist" aria-label="Día de la semana" className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((name, i) => {
          const filled = (stored?.plan.days[i].length ?? 0) > 0;
          return (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={i === day}
              aria-label={name}
              onClick={() => setDay(i)}
              className={`rounded-lg py-2 text-xs font-semibold ${
                i === day ? "bg-emerald-600 text-white" : filled ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-400"
              }`}
            >
              {name.slice(0, 2)}
            </button>
          );
        })}
      </div>

      {editing ? (
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Plan del {WEEKDAYS[day].toLowerCase()}</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              className={`${inputClass} font-mono text-sm`}
              placeholder={"Desayuno:\n- 2 huevos\n- 1 tortilla\n\nComida:\n- 120 g de pollo"}
            />
            <span className="mt-1 block text-xs text-slate-500">Escribe cada comida con dos puntos («Cena:») y abajo un alimento por línea.</span>
          </label>
          <fieldset>
            <legend className="mb-1 text-xs text-slate-500">Usar lo mismo también el…</legend>
            <div className="flex flex-wrap gap-1">
              {WEEKDAYS.map((name, i) =>
                i === day ? null : (
                  <label key={name} className={`cursor-pointer rounded-full border px-3 py-1 text-xs ${alsoDays.includes(i) ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-200"}`}>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={alsoDays.includes(i)}
                      onChange={(e) => setAlsoDays((d) => (e.target.checked ? [...d, i] : d.filter((x) => x !== i)))}
                    />
                    {name}
                  </label>
                ),
              )}
            </div>
          </fieldset>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(false)} className={ghostButtonClass}>Cancelar</button>
            <button type="button" disabled={busy} onClick={onSave} className={buttonClass}>Guardar</button>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-xl bg-slate-50 p-3">
            {meals.length ? <PlanMeals meals={meals} /> : <p className="text-sm text-slate-500">Sin comidas para el {WEEKDAYS[day].toLowerCase()}.</p>}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {pdf.data && (
              <button type="button" disabled={busy} onClick={onReread} className={ghostButtonClass}>
                {busy ? "Leyendo…" : stored ? "Volver a leer el PDF" : "📖 Leer mi PDF"}
              </button>
            )}
            <button type="button" onClick={startEdit} className={buttonClass}>✏️ Editar {WEEKDAYS[day].toLowerCase()}</button>
          </div>
        </>
      )}

      {stored && stored.plan.general.length > 0 && (
        <details className="rounded-xl border border-slate-200 p-3 text-sm">
          <summary className="cursor-pointer font-medium text-slate-700">Otras indicaciones del PDF</summary>
          <ul className="mt-2 space-y-1 text-slate-600">
            {stored.plan.general.map((g, i) => <li key={i}>{g}</li>)}
          </ul>
        </details>
      )}
      {stored && (
        <button type="button" onClick={onClear} className="text-xs text-slate-400 underline hover:text-rose-700">Borrar plan por día</button>
      )}
    </div>
  );
}
