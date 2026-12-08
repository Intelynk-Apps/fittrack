import { PresetForm, PresetList, SettingsForm } from "@/components/presets";
import { Card } from "@/components/ui";
import { getSettings, listPresets } from "@/server/queries";

export const dynamic = "force-dynamic";

export default async function FoodsPage() {
  const [presets, settings] = await Promise.all([listPresets(), getSettings()]);
  return (
    <>
      <h1 className="text-lg font-bold">Alimentos frecuentes y ajustes</h1>
      <Card title="Nuevo alimento frecuente">
        <PresetForm />
      </Card>
      <Card title={`Catálogo (${presets.length})`}>
        <PresetList presets={presets} />
      </Card>
      <Card title="Ajustes">
        <SettingsForm defaultTargetKcal={settings.defaultTargetKcal} weeklyOffPlanLimit={settings.weeklyOffPlanLimit} />
      </Card>
    </>
  );
}
