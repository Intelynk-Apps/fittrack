import { describe, expect, it } from "vitest";
import { ruptureLevel, ruptureMessage, rupturesForDay, statusAfterOffPlanChange } from "./ruptures";

describe("rupturas", () => {
  it("cuenta cada entrada fuera de plan", () => {
    expect(rupturesForDay({ dietStatus: "BROKEN", offPlanEntries: 2 })).toBe(2);
  });

  it("un día roto sin detalle cuenta como 1", () => {
    expect(rupturesForDay({ dietStatus: "BROKEN", offPlanEntries: 0 })).toBe(1);
    expect(rupturesForDay({ dietStatus: "PARTIAL", offPlanEntries: 0 })).toBe(0);
  });

  it("el nivel cambia pero nunca bloquea", () => {
    expect(ruptureLevel(0, 1)).toBe("OK");
    expect(ruptureLevel(1, 1)).toBe("AT_LIMIT");
    expect(ruptureLevel(2, 1)).toBe("EXCEEDED");
    expect(ruptureLevel(3, 1)).toBe("EXCEEDED");
    expect(ruptureLevel(0, 0)).toBe("OK");
  });

  it("mensajes", () => {
    expect(ruptureMessage(0, 1)).toBe("Te queda 1 ruptura esta semana");
    expect(ruptureMessage(1, 1)).toBe("Usaste tu ruptura de la semana");
    expect(ruptureMessage(3, 1)).toBe("3 rupturas esta semana: 2 por encima de lo recomendado");
  });

  it("estado del día tras cambios fuera de plan", () => {
    expect(statusAfterOffPlanChange("ON_TRACK", 1)).toBe("BROKEN");
    expect(statusAfterOffPlanChange("BROKEN", 0)).toBe("ON_TRACK");
    expect(statusAfterOffPlanChange("PARTIAL", 0)).toBe("PARTIAL");
  });
});
