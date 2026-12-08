import { describe, expect, it } from "vitest";
import {
  addDays, addMonths, eachDay, formatLong, isISODate, monthRange, todayIn, weekRange, weekdayIndex,
} from "./dates";

describe("dates", () => {
  it("valida fechas ISO reales", () => {
    expect(isISODate("2026-12-08")).toBe(true);
    expect(isISODate("2026-02-30")).toBe(false);
    expect(isISODate("2026-1-5")).toBe(false);
    expect(isISODate(undefined)).toBe(false);
  });

  it("la semana va de lunes a domingo", () => {
    // 2026-12-08 es martes
    expect(weekdayIndex("2026-12-07")).toBe(0);
    expect(weekRange("2026-12-08")).toEqual({ start: "2026-12-07", end: "2026-12-13" });
    // el domingo pertenece a la semana que empezó el lunes anterior
    expect(weekRange("2026-12-13")).toEqual({ start: "2026-12-07", end: "2026-12-13" });
    // el lunes empieza semana nueva
    expect(weekRange("2026-12-14").start).toBe("2026-12-14");
  });

  it("cruza meses y años", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(weekRange("2027-01-01")).toEqual({ start: "2026-12-28", end: "2027-01-03" });
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-01");
    expect(addMonths("2026-03-31", -1)).toBe("2026-02-01");
  });

  it("calcula el rango del mes", () => {
    expect(monthRange("2028-02-10")).toEqual({ start: "2028-02-01", end: "2028-02-29" });
    expect(eachDay(monthRange("2026-11-03"))).toHaveLength(30);
  });

  it("obtiene hoy en la zona horaria indicada", () => {
    const instant = new Date("2026-12-08T03:30:00Z");
    expect(todayIn("UTC", instant)).toBe("2026-12-08");
    expect(todayIn("America/Mexico_City", instant)).toBe("2026-12-07");
  });

  it("formatea en español", () => {
    expect(formatLong("2026-12-08")).toBe("Martes 8 de diciembre");
  });
});
