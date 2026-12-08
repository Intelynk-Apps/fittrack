import { describe, expect, it } from "vitest";
import { exerciseProgress, prefillFromLast, volume, weightStep } from "./progress";

describe("progreso de ejercicios", () => {
  const logs = [
    { date: "2026-12-01", exerciseId: "press", name: "Press banca", sets: 4, reps: 8, weightKg: 60 },
    { date: "2026-12-08", exerciseId: "press", name: "Press banca", sets: 4, reps: 10, weightKg: 65 },
    { date: "2026-12-04", exerciseId: "press", name: "Press banca", sets: 4, reps: 8, weightKg: 62.5 },
    { date: "2026-12-08", exerciseId: "press", name: "Press banca", sets: 2, reps: 5, weightKg: 40 }, // mismo día, menor
    { date: "2026-12-01", exerciseId: null, name: "Fondos ", sets: 3, reps: 12, weightKg: 0 },
    { date: "2026-12-08", exerciseId: null, name: "fondos", sets: 3, reps: 15, weightKg: 0 },
  ];

  it("ordena por fecha y calcula cambios", () => {
    const [press, fondos] = exerciseProgress(logs);
    expect(press.points.map((p) => p.date)).toEqual(["2026-12-01", "2026-12-04", "2026-12-08"]);
    expect(press.last).toMatchObject({ weightKg: 65, reps: 10, volume: 2600 });
    expect(press.weightChangeKg).toBe(5);
    expect(press.repsChange).toBe(2);
    expect(press.bestWeightKg).toBe(65);
    expect(fondos.points).toHaveLength(2);
    expect(fondos.repsChange).toBe(3);
  });

  it("precarga con la última sesión o con la plantilla", () => {
    const pre = prefillFromLast(
      [
        { id: "press", name: "Press banca", sets: 3, reps: 10, weightKg: 50 },
        { id: "curl", name: "Curl", sets: 3, reps: 12, weightKg: 10 },
      ],
      logs,
    );
    expect(pre[0]).toMatchObject({ sets: 4, reps: 10, weightKg: 65, lastDate: "2026-12-08" });
    expect(pre[1]).toMatchObject({ sets: 3, reps: 12, weightKg: 10, lastDate: null });
  });

  it("volumen y paso de peso", () => {
    expect(volume(4, 10, 62.5)).toBe(2500);
    expect(weightStep(8)).toBe(1);
    expect(weightStep(40)).toBe(2.5);
  });
});
