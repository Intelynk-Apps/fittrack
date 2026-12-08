import { describe, expect, it } from "vitest";
import { categoryForHour, progressPct, totals } from "./calories";

describe("calorías", () => {
  it("suma totales y promedia sobre días registrados", () => {
    const t = totals([
      { consumed: 2200, burned: 300, target: 2000 },
      { consumed: 1800, burned: 0, target: 2000 },
      { consumed: 0, burned: 0, target: 2000 }, // día sin registro
    ]);
    expect(t).toEqual({
      consumed: 4000, burned: 300, target: 4000, balance: 0, avgConsumed: 2000, daysLogged: 2,
    });
  });

  it("porcentaje del objetivo", () => {
    expect(progressPct(1500, 2000)).toBe(75);
    expect(progressPct(100, 0)).toBe(0);
  });

  it("deduce la categoría por hora", () => {
    expect(categoryForHour(8)).toBe("BREAKFAST");
    expect(categoryForHour(14)).toBe("LUNCH");
    expect(categoryForHour(21)).toBe("DINNER");
    expect(categoryForHour(2)).toBe("SNACK");
  });
});
