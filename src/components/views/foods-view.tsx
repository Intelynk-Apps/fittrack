"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { PresetForm, PresetList, SettingsForm } from "@/components/presets";
import { Card } from "@/components/ui";
import { useLiveQuery } from "@/lib/data/live";
import { getSettings, listPresets } from "@/lib/data/queries";
import { QueryState } from "./query-state";

export function FoodsView() {
  const { username } = useAuth();
  const query = useLiveQuery("foods", () => Promise.all([listPresets(), getSettings()]));
  return (
    <>
      <h1 className="text-lg font-bold">Alimentos frecuentes y ajustes</h1>
      <QueryState query={query} />
      {query.data && (
        <>
          <Card title="Nuevo alimento frecuente">
            <PresetForm />
          </Card>
          <Card title={`Catálogo (${query.data[0].length})`}>
            <PresetList presets={query.data[0]} />
          </Card>
          <Card title="Ajustes">
            <SettingsForm
              key={`${query.data[1].defaultTargetKcal}-${query.data[1].weeklyOffPlanLimit}`}
              defaultTargetKcal={query.data[1].defaultTargetKcal}
              weeklyOffPlanLimit={query.data[1].weeklyOffPlanLimit}
            />
          </Card>
          <Card title={`Cuenta · ${username}`}>
            <ChangePasswordForm />
          </Card>
        </>
      )}
    </>
  );
}
