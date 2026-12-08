"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { DietPlanEditor } from "@/components/diet/diet-plan-editor";
import { DocumentCard } from "@/components/documents/document-card";
import { PresetForm, PresetList, SettingsForm } from "@/components/presets";
import { ThemeSetting } from "@/components/theme";
import { Card } from "@/components/ui";
import { useLiveQuery } from "@/lib/data/live";
import { getSettings, listPresets } from "@/lib/data/queries";
import { QueryState } from "./query-state";

export function ProfileView() {
  const { username } = useAuth();
  const query = useLiveQuery("profile", () => Promise.all([getSettings(), listPresets()]));
  return (
    <>
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-chrome font-display text-2xl font-bold text-chrome-gold ring-2 ring-gold ring-offset-2 ring-offset-canvas" aria-hidden>
          {username.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-[34px] font-bold leading-none tracking-tight text-ink break-words">{username}</h1>
          <p className="mt-1 text-sm text-muted">Tu perfil y ajustes</p>
        </div>
      </div>
      <QueryState query={query} />
      {query.data && (
        <>
          <Card title="Ajustes">
            <SettingsForm
              key={`${query.data[0].defaultTargetKcal}-${query.data[0].weeklyOffPlanLimit}`}
              defaultTargetKcal={query.data[0].defaultTargetKcal}
              weeklyOffPlanLimit={query.data[0].weeklyOffPlanLimit}
            />
          </Card>
          <Card title="Mi dieta en PDF">
            <DocumentCard kind="dieta" />
          </Card>
          <Card id="plan" title="Mi plan por día">
            <DietPlanEditor />
          </Card>
          <Card id="frecuentes" title={`Alimentos frecuentes (${query.data[1].length})`}>
            <PresetForm />
            <div className="mt-4 border-t border-line pt-2">
              <PresetList presets={query.data[1]} />
            </div>
          </Card>
          <Card title="Apariencia">
            <ThemeSetting />
          </Card>
          <Card title="Cuenta">
            <ChangePasswordForm />
          </Card>
        </>
      )}
    </>
  );
}
