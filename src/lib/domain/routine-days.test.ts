import { describe, expect, it } from "vitest";
import { formatWeekdays, routinesForDay } from "./routine-days";

describe("routine-days", () => {
  it("elige las rutinas del día", () => {
    const rs = [{ id: "a", weekdays: [0, 2, 4] }, { id: "b", weekdays: [1, 3] }, { id: "c", weekdays: [] }];
    expect(routinesForDay(rs, 2).map((r) => r.id)).toEqual(["a"]);
    expect(routinesForDay(rs, 6)).toEqual([]);
  });
  it("describe los días", () => {
    expect(formatWeekdays([])).toBe("");
    expect(formatWeekdays([4, 0, 2])).toBe("Lun, Mié y Vie");
    expect(formatWeekdays([3])).toBe("Jue");
    expect(formatWeekdays([0, 1, 2, 3, 4])).toBe("Lunes a viernes");
    expect(formatWeekdays([5, 6])).toBe("Fines de semana");
    expect(formatWeekdays([0, 1, 2, 3, 4, 5, 6])).toBe("Todos los días");
  });
});
