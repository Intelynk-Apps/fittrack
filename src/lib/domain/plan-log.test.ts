import { describe, expect, it } from "vitest";
import { findPlanEntry, isPlanEntryFor, planEntryName } from "./plan-log";

const meal = { name: "Desayuno", items: ["1 taza de avena", "1 plátano"] };

describe("plan-log", () => {
  it("arma el nombre con la comida y sus alimentos", () => {
    expect(planEntryName(meal)).toBe("Desayuno: 1 taza de avena, 1 plátano");
  });
  it("recorta a 120 caracteres", () => {
    expect(planEntryName({ name: "Comida", items: ["x".repeat(200)] })).toHaveLength(120);
  });
  it("reconoce la comida registrada del plan", () => {
    expect(isPlanEntryFor("Desayuno: 1 taza de avena", meal)).toBe(true);
    expect(isPlanEntryFor("Desayuno tardío", meal)).toBe(false);
    expect(findPlanEntry([{ id: 1, name: "Café" }, { id: 2, name: "Desayuno: avena" }], meal)?.id).toBe(2);
  });
});
