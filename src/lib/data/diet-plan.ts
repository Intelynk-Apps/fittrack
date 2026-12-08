import { isDietPlan, parseDietPlan, planIsEmpty, type DietPlan, type PlanMeal } from "../domain/diet-plan";
import { extractPdfText } from "../pdf-text";
import type { Json } from "../database.types";
import { supabase } from "../supabase";
import { downloadDocument } from "./documents";
import { notifyDataChanged } from "./live";

export interface StoredDietPlan {
  plan: DietPlan;
  source: "pdf" | "manual";
  updatedAt: string;
}

/** null si el usuario aún no tiene plan leído. */
export async function getDietPlan(): Promise<StoredDietPlan | null> {
  const { data, error } = await supabase.from("diet_plans").select("plan, source, updated_at").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data || !isDietPlan(data.plan)) return null;
  return { plan: data.plan, source: data.source === "manual" ? "manual" : "pdf", updatedAt: data.updated_at };
}

async function save(plan: DietPlan, source: "pdf" | "manual") {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new Error("Tu sesión expiró, vuelve a entrar");
  const { error } = await supabase
    .from("diet_plans")
    .upsert({ user_id: userId, plan: plan as unknown as Json, source, updated_at: new Date().toISOString() });
  if (error) throw new Error("No se pudo guardar el plan");
  notifyDataChanged();
}

export type ReadResult =
  | { ok: true; plan: DietPlan }
  | { ok: false; error: string; reason: "no-text" | "no-structure" | "error" };

/** Lee el texto del PDF, arma el plan por día y lo guarda. */
export async function readDietPdf(source: Blob): Promise<ReadResult> {
  try {
    const items = await extractPdfText(new Uint8Array(await source.arrayBuffer()));
    if (items.length === 0) {
      await deleteDietPlan(); // no dejar el plan de un PDF anterior
      return { ok: false, reason: "no-text", error: "El PDF no tiene texto (parece escaneado o una imagen). Puedes escribir tu plan a mano." };
    }
    const plan = parseDietPlan(items);
    await save(plan, "pdf");
    if (planIsEmpty(plan)) {
      return { ok: false, reason: "no-structure", error: "No encontramos días ni comidas en el PDF. Puedes escribir tu plan a mano." };
    }
    return { ok: true, plan };
  } catch (e) {
    return { ok: false, reason: "error", error: e instanceof Error ? e.message : "No se pudo leer el PDF" };
  }
}

/** Vuelve a leer el PDF ya subido (por ejemplo, si se subió antes de esta función). */
export async function rereadDietPdf(): Promise<ReadResult> {
  try {
    return await readDietPdf(await downloadDocument("dieta"));
  } catch (e) {
    return { ok: false, reason: "error", error: e instanceof Error ? e.message : "No se pudo leer el PDF" };
  }
}

/** Guarda la corrección manual de uno o varios días. */
export async function saveDietDays(current: DietPlan | null, days: number[], meals: PlanMeal[]): Promise<void> {
  const base: DietPlan = current ?? { version: 1, layout: "unknown", days: Array.from({ length: 7 }, () => []), general: [] };
  const next: DietPlan = { ...base, days: base.days.map((d, i) => (days.includes(i) ? meals : d)) };
  await save(next, "manual");
}

export async function deleteDietPlan(): Promise<void> {
  const { error } = await supabase.from("diet_plans").delete().not("user_id", "is", null);
  if (error) throw new Error(error.message);
  notifyDataChanged();
}
