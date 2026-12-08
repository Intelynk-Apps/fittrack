"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { DietPlanEditor } from "@/components/diet/diet-plan-editor";
import { DocumentCard } from "@/components/documents/document-card";
import { PresetForm, PresetList, SettingsForm } from "@/components/presets";
import { Card } from "@/components/ui";
import { useLiveQuery } from "@/lib/data/live";
import { getSettings, listPresets } from "@/lib/data/queries";
import { QueryState } from "./query-state";

export function ProfileView() {
  const { username } = useAuth();
  const query = useLiveQuery("profile", () => Promise.all([getSettings(), listPresets()]));
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-800" aria-hidden>
          {username.slice(0, 1).toUpperCase()}
        </span>
        <div>
          <h1 className="text-lg font-bold">{username}</h1>
          <p className="text-xs text-slate-500">Tu perfil</p>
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
          <div id="plan" className="scroll-mt-4">
            <Card title="Mi plan por día">
              <DietPlanEditor />
            </Card>
          </div>
          <Card title={`Alimentos frecuentes (${query.data[1].length})`}>
            <PresetForm />
            <div className="mt-4 border-t border-slate-100 pt-2">
              <PresetList presets={query.data[1]} />
            </div>
          </Card>
          <Card title="Cuenta">
            <ChangePasswordForm />
          </Card>
        </>
      )}
    </>
  );
}
