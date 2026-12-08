import { describe, expect, it } from "vitest";
import { summarizePeriod, summarizeWeek, weeksTouching, type LogForSummary } from "./summary";

const log = (date: string, extra: Partial<LogForSummary> = {}): LogForSummary => ({
  date, dietStatus: "ON_TRACK", targetKcal: 2000, meals: [], workouts: [], ...extra,
});

describe("resúmenes", () => {
  it("rellena días sin registro y suma totales", () => {
    const s = summarizePeriod({ start: "2026-12-07", end: "2026-12-09" }, [
      log("2026-12-07", { meals: [{ calories: 1800, isOffPlan: false }], workouts: [{ durationMinutes: 45, caloriesBurned: 300 }] }),
      log("2026-12-08", { dietStatus: "BROKEN", meals: [{ calories: 670, isOffPlan: true }, { calories: 150, isOffPlan: true }] }),
      log("2026-12-20"), // fuera del rango
    ], 2000);
    expect(s.days.map((d) => d.logged)).toEqual([true, true, false]);
    expect(s.calories.consumed).toBe(2620);
    expect(s.ruptures).toBe(2);
    expect(s.workoutMinutes).toBe(45);
    expect(s.daysBroken).toBe(1);
  });

  it("la semana marca exceso sin bloquear", () => {
    const w = summarizeWeek("2026-12-10", [
      log("2026-12-08", { meals: [{ calories: 670, isOffPlan: true }] }),
      log("2026-12-12", { dietStatus: "BROKEN" }),
    ], 2000, 1);
    expect(w.range).toEqual({ start: "2026-12-07", end: "2026-12-13" });
    expect(w.ruptures).toBe(2);
    expect(w.level).toBe("EXCEEDED");
  });

  it("semanas que tocan un mes", () => {
    expect(weeksTouching({ start: "2026-12-01", end: "2026-12-31" })).toEqual([
      "2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28",
    ]);
  });
});
