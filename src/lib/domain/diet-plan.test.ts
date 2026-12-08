import { describe, expect, it } from "vitest";
import {
  dayToText,
  parseDayHeading,
  parseDietPlan,
  parseMealHeading,
  textToDay,
  type PdfTextItem,
} from "./diet-plan";

/** Arma fragmentos como los entrega pdf.js: una línea por renglón. */
function lines(...rows: string[]): PdfTextItem[] {
  return rows.map((str, i) => ({ str, x: 40, y: 50 + i * 14, width: str.length * 5, page: 1 }));
}

/** Tabla alineada a la izquierda: `rows[r][0]` es la etiqueta; "\n" parte una celda en renglones. */
function grid(header: string[], rows: string[][], labelWidth = 70): PdfTextItem[] {
  const items: PdfTextItem[] = [];
  const colX = (c: number) => 40 + labelWidth + c * 80;
  header.forEach((h, c) => items.push({ str: h, x: colX(c) + 20, y: 40, width: 40, page: 1 }));
  let y = 60;
  for (const row of rows) {
    let height = 1;
    row.forEach((text, c) => {
      const x = (c === 0 ? 40 : colX(c - 1)) + 3;
      const parts = text.split("\n").filter(Boolean);
      parts.forEach((str, k) => items.push({ str, x, y: y + k * 12, width: Math.min(70, str.length * 4), page: 1 }));
      height = Math.max(height, parts.length);
    });
    y += height * 12 + 10;
  }
  return items;
}

describe("encabezados", () => {
  it("reconoce días, rangos y listas", () => {
    expect(parseDayHeading("LUNES")?.days).toEqual([0]);
    expect(parseDayHeading("Miércoles:")?.days).toEqual([2]);
    expect(parseDayHeading("Lunes a viernes")?.days).toEqual([0, 1, 2, 3, 4]);
    expect(parseDayHeading("Lunes, miércoles y viernes")?.days).toEqual([0, 2, 4]);
    expect(parseDayHeading("Sábado y domingo")?.days).toEqual([5, 6]);
    expect(parseDayHeading("Día 3")?.days).toEqual([2]);
    expect(parseDayHeading("Domingo: libre")).toEqual({ days: [6], rest: "libre" });
    expect(parseDayHeading("Avena con fruta")).toBeNull();
    expect(parseDayHeading("Lunesito")).toBeNull();
  });

  it("reconoce comidas con hora y sufijos", () => {
    expect(parseMealHeading("DESAYUNO")?.name).toBe("Desayuno");
    expect(parseMealHeading("Colación matutina: 1 manzana")).toEqual({ name: "Colación matutina", rest: "1 manzana" });
    expect(parseMealHeading("Comida (2:00 pm)")?.name).toBe("Comida");
    expect(parseMealHeading("Cena - 2 tostadas")).toEqual({ name: "Cena", rest: "2 tostadas" });
    expect(parseMealHeading("Cenar ligero")).toBeNull();
  });
});

describe("parseDietPlan: secciones por día", () => {
  it("separa días y comidas", () => {
    const plan = parseDietPlan(
      lines(
        "Plan de alimentación – Juan",
        "LUNES",
        "Desayuno",
        "• 2 huevos revueltos",
        "• 1 tortilla de maíz",
        "Comida: 120 g de pechuga",
        "Cena",
        "1 taza de leche",
        "MARTES",
        "Desayuno: avena con fruta",
      ),
    );
    expect(plan.layout).toBe("days");
    expect(plan.general).toEqual(["Plan de alimentación – Juan"]);
    expect(plan.days[0]).toEqual([
      { name: "Desayuno", items: ["2 huevos revueltos", "1 tortilla de maíz"] },
      { name: "Comida", items: ["120 g de pechuga"] },
      { name: "Cena", items: ["1 taza de leche"] },
    ]);
    expect(plan.days[1]).toEqual([{ name: "Desayuno", items: ["avena con fruta"] }]);
    expect(plan.days[2]).toEqual([]);
  });

  it("aplica rangos de días", () => {
    const plan = parseDietPlan(lines("Lunes a viernes", "Desayuno: avena", "Sábado y domingo", "Desayuno: chilaquiles"));
    for (const d of [0, 1, 2, 3, 4]) expect(plan.days[d][0].items).toEqual(["avena"]);
    expect(plan.days[5][0].items).toEqual(["chilaquiles"]);
    expect(plan.days[6][0].items).toEqual(["chilaquiles"]);
  });

  it("une un renglón partido", () => {
    const plan = parseDietPlan(lines("Lunes", "Comida", "1 taza de arroz con", "verduras al vapor"));
    expect(plan.days[0][0].items).toEqual(["1 taza de arroz con verduras al vapor"]);
  });

  it("ignora números de página", () => {
    const plan = parseDietPlan(lines("Lunes", "Cena: pan", "2", "Página 1 de 3"));
    expect(plan.days[0][0].items).toEqual(["pan"]);
    expect(plan.general).toEqual([]);
  });
});

describe("parseDietPlan: menú sin días", () => {
  it("lo repite toda la semana", () => {
    const plan = parseDietPlan(lines("Recomendaciones: tomar 2 L de agua", "Desayuno", "avena", "Cena", "yogur"));
    expect(plan.layout).toBe("same-every-day");
    for (const d of plan.days) expect(d.map((m) => m.name)).toEqual(["Desayuno", "Cena"]);
    expect(plan.general).toEqual(["Recomendaciones: tomar 2 L de agua"]);
  });

  it("sin estructura reconocible queda vacío", () => {
    const plan = parseDietPlan(lines("Hola", "Texto libre"));
    expect(plan.layout).toBe("unknown");
    expect(plan.days.every((d) => d.length === 0)).toBe(true);
  });
});

describe("parseDietPlan: tablas", () => {
  it("días como columnas y comidas como filas", () => {
    const plan = parseDietPlan(
      grid(
        ["Lunes", "Martes", "Miércoles"],
        [
          ["Desayuno", "Avena\nManzana", "Huevo con\njamón", "Molletes con pico\nde gallo\nPapaya"],
          ["Comida", "Pollo", "Pescado", "Carne"],
          ["Cena", "Yogur", "", "Sándwich"],
        ],
      ),
    );
    expect(plan.layout).toBe("table");
    expect(plan.days[0]).toEqual([
      { name: "Desayuno", items: ["Avena", "Manzana"] },
      { name: "Comida", items: ["Pollo"] },
      { name: "Cena", items: ["Yogur"] },
    ]);
    expect(plan.days[1]).toEqual([
      { name: "Desayuno", items: ["Huevo con jamón"] },
      { name: "Comida", items: ["Pescado"] },
    ]);
    expect(plan.days[2].map((m) => m.items)).toEqual([["Molletes con pico de gallo", "Papaya"], ["Carne"], ["Sándwich"]]);
    expect(plan.days[3]).toEqual([]);
  });

  it("etiqueta de fila partida en dos renglones y comidas dentro de la celda", () => {
    const plan = parseDietPlan(
      grid(
        ["Lunes", "Martes", "Miércoles"],
        [
          ["Colación\nmatutina", "Manzana", "Pera", "Uvas"],
          ["", "Desayuno: avena\nCena: yogur", "Comida: pollo", ""],
        ],
      ),
    );
    expect(plan.days[0]).toEqual([
      { name: "Colación matutina", items: ["Manzana"] },
      { name: "Desayuno", items: ["avena"] },
      { name: "Cena", items: ["yogur"] },
    ]);
    expect(plan.days[1].map((m) => m.name)).toEqual(["Colación matutina", "Comida"]);
  });

  it("comidas como columnas y días como filas", () => {
    const plan = parseDietPlan(
      grid(
        ["Desayuno", "Comida", "Cena"],
        [
          ["Lunes", "Avena", "Pollo", "Yogur"],
          ["Martes", "Huevo", "Pescado", "Pan"],
        ],
      ),
    );
    expect(plan.layout).toBe("table");
    expect(plan.days[0]).toEqual([
      { name: "Desayuno", items: ["Avena"] },
      { name: "Comida", items: ["Pollo"] },
      { name: "Cena", items: ["Yogur"] },
    ]);
    expect(plan.days[1].map((m) => m.items[0])).toEqual(["Huevo", "Pescado", "Pan"]);
  });
});

describe("parseDietPlan: fragmentos de pdf.js", () => {
  it("separa un fragmento que junta la etiqueta y la primera celda", () => {
    const items: PdfTextItem[] = [
      { str: "Desayuno", x: 120, y: 45, width: 57, page: 1 },
      { str: "Comida", x: 325, y: 45, width: 44, page: 1 },
      { str: "Cena", x: 518, y: 45, width: 29, page: 1 },
      { str: "Lunes", x: 10, y: 65, width: 33, page: 1, height: 8 },
      { str: "Avena", x: 68, y: 65, width: 30, page: 1, height: 8 },
      { str: "Pollo", x: 236, y: 65, width: 30, page: 1, height: 8 },
      { str: "Pan", x: 464, y: 65, width: 20, page: 1, height: 8 },
      { str: "Martes Molletes con frijoles", x: 10, y: 85, width: 150, page: 1, height: 8 },
      { str: "Tinga", x: 236, y: 85, width: 30, page: 1, height: 8 },
      { str: "Yogur", x: 464, y: 85, width: 30, page: 1, height: 8 },
    ];
    const plan = parseDietPlan(items);
    expect(plan.days[1]).toEqual([
      { name: "Desayuno", items: ["Molletes con frijoles"] },
      { name: "Comida", items: ["Tinga"] },
      { name: "Cena", items: ["Yogur"] },
    ]);
    expect(plan.days[0].map((m) => m.items[0])).toEqual(["Avena", "Pollo", "Pan"]);
  });
});

describe("edición de un día", () => {
  it("ida y vuelta texto ↔ comidas", () => {
    const meals = [
      { name: "Desayuno", items: ["avena", "1 plátano"] },
      { name: "Cena", items: ["yogur"] },
    ];
    expect(textToDay(dayToText(meals))).toEqual(meals);
  });

  it("acepta 'Comida: algo' en la misma línea y líneas sin encabezado", () => {
    expect(textToDay("pan tostado\nComida: arroz\n- frijoles\n\n")).toEqual([
      { name: "Plan del día", items: ["pan tostado"] },
      { name: "Comida", items: ["arroz", "frijoles"] },
    ]);
  });
});
