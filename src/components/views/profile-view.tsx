"use client";

import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { DietPlanEditor } from "@/components/diet/diet-plan-editor";
import { DocumentCard } from "@/components/documents/document-card";
import { AutoSaveSetting, PresetForm, PresetList } from "@/components/presets";
import { ThemeSetting, useAccent, useThemePreference } from "@/components/theme";
import { Card } from "@/components/ui";
import { getDietPlan } from "@/lib/data/diet-plan";
import { useLiveQuery } from "@/lib/data/live";
import { getSettings, listPresets } from "@/lib/data/queries";
import { planIsEmpty } from "@/lib/domain/diet-plan";
import { QueryState } from "./query-state";

const SECTIONS = {
  objetivo: "Objetivo diario",
  rupturas: "Rupturas por semana",
  dieta: "Mi dieta",
  frecuentes: "Alimentos frecuentes",
  apariencia: "Apariencia",
  contrasena: "Contraseña",
} as const;
type Section = keyof typeof SECTIONS;
const isSection = (s: string | null): s is Section => !!s && s in SECTIONS;

const nf = new Intl.NumberFormat("es-MX");

/** Perfil: un índice corto; cada fila abre su propia pantalla. */
export function ProfileView() {
  const raw = useSearchParams().get("seccion");
  const query = useLiveQuery("profile", () => Promise.all([getSettings(), listPresets()]));
  const section = isSection(raw) ? raw : null;
  return (
    <>
      {section ? <SubHeader title={SECTIONS[section]} /> : <ProfileHeader />}
      <QueryState query={query} />
      {query.data && (section ? <SectionBody section={section} data={query.data} /> : <ProfileIndex data={query.data} />)}
    </>
  );
}

type Data = [Awaited<ReturnType<typeof getSettings>>, Awaited<ReturnType<typeof listPresets>>];

function ProfileHeader() {
  const { username } = useAuth();
  return (
    <div className="flex items-center gap-4">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-soft font-display text-2xl font-extrabold text-gold-ink" aria-hidden>
        {username.slice(0, 1).toUpperCase()}
      </span>
      <h1 className="min-w-0 font-display text-[28px] leading-tight font-extrabold tracking-tight break-words text-ink">{username}</h1>
    </div>
  );
}

function SubHeader({ title }: { title: string }) {
  return (
    <div>
      <Link href="/perfil/" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full pr-3 pl-1 text-sm font-bold text-gold-ink transition-colors hover:bg-sunken">
        <ChevronLeft size={20} strokeWidth={2} aria-hidden />
        Perfil
      </Link>
      <h1 className="mt-1 font-display text-[28px] leading-tight font-extrabold tracking-tight text-ink">{title}</h1>
    </div>
  );
}

function ProfileIndex({ data: [settings, presets] }: { data: Data }) {
  const { signOut } = useAuth();
  const plan = useLiveQuery("diet-plan", getDietPlan);
  const theme = useThemePreference();
  const accent = useAccent();
  const hasPlan = plan.data && !planIsEmpty(plan.data.plan);
  const look = `${accent === "rosa" ? "Rosa" : "Grafito y oro"}, ${theme === "dark" ? "oscuro" : theme === "light" ? "claro" : "automático"}`;

  return (
    <>
      <ul className="divide-y divide-line border-y border-line">
        <IndexRow section="objetivo" value={`${nf.format(settings.defaultTargetKcal)} kcal`} />
        <IndexRow section="rupturas" value={String(settings.weeklyOffPlanLimit)} />
        <IndexRow section="dieta" value={plan.data === undefined ? "" : hasPlan ? "Plan cargado" : "Sin plan"} />
        <IndexRow section="frecuentes" value={String(presets.length)} />
        <IndexRow section="apariencia" value={look} />
        <IndexRow section="contrasena" />
      </ul>
      <button
        type="button"
        onClick={() => void signOut()}
        className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-bold text-bad transition-colors hover:bg-bad-soft"
      >
        <LogOut size={18} strokeWidth={2} aria-hidden />
        Cerrar sesión
      </button>
    </>
  );
}

function IndexRow({ section, value }: { section: Section; value?: string }) {
  return (
    <li>
      <Link href={`/perfil/?seccion=${section}`} className="flex min-h-14 items-center gap-3 transition-colors hover:text-gold-ink">
        <span className="flex-1 font-bold text-ink">{SECTIONS[section]}</span>
        {value && <span className="max-w-[50%] truncate text-sm text-muted">{value}</span>}
        <ChevronRight size={18} strokeWidth={2} aria-hidden className="shrink-0 text-faint" />
      </Link>
    </li>
  );
}

function SectionBody({ section, data: [settings, presets] }: { section: Section; data: Data }) {
  const body: Record<Section, ReactNode> = {
    objetivo: (
      <AutoSaveSetting
        key={settings.defaultTargetKcal}
        field="defaultTargetKcal"
        label="Calorías al día"
        hint="Se aplica desde hoy. Para cambiar solo un día, usa «⋯» en Hoy."
        unit="kcal"
        min={500}
        max={10000}
        initial={settings.defaultTargetKcal}
        other={settings.weeklyOffPlanLimit}
      />
    ),
    rupturas: (
      <AutoSaveSetting
        key={settings.weeklyOffPlanLimit}
        field="weeklyOffPlanLimit"
        label="Rupturas recomendadas por semana"
        hint="Solo es un aviso: nunca te impide registrar."
        min={0}
        max={14}
        initial={settings.weeklyOffPlanLimit}
        other={settings.defaultTargetKcal}
      />
    ),
    dieta: (
      <>
        <section>
          <h2 className="mb-4 text-[15px] font-semibold tracking-tight text-ink">Tu dieta en PDF</h2>
          <DocumentCard kind="dieta" />
        </section>
        <Card title="Plan por día">
          <DietPlanEditor />
        </Card>
      </>
    ),
    frecuentes: (
      <>
        <PresetForm />
        {presets.length > 0 && (
          <div className="border-t border-line pt-2">
            <PresetList presets={presets} />
          </div>
        )}
      </>
    ),
    apariencia: <ThemeSetting />,
    contrasena: <ChangePasswordForm />,
  };
  return <div className="space-y-6">{body[section]}</div>;
}
