import { describe, expect, it } from "vitest";
import { estimateItem, estimateMeal, mealCategoryFor, parseQuantity } from "./kcal-estimate";

const kcal = (s: string) => estimateItem(s).kcal;

describe("cantidades", () => {
  it("lee números, fracciones, mixtos y palabras", () => {
    expect(parseQuantity("1/2")).toBe(0.5);
    expect(parseQuantity("1 1/2")).toBe(1.5);
    expect(parseQuantity("½")).toBe(0.5);
    expect(parseQuantity("1.5")).toBe(1.5);
    expect(parseQuantity("1,5")).toBe(1.5);
    expect(parseQuantity("media")).toBe(0.5);
    expect(parseQuantity("dos")).toBe(2);
    expect(parseQuantity("un tercio")).toBeCloseTo(1 / 3);
  });
});

describe("alimentos con cantidad", () => {
  it("cantidad entre paréntesis o al inicio", () => {
    expect(kcal("10 almendras")).toBe(70);
    expect(kcal("Puñado de almendras (30 g)")).toBe(174);
    expect(kcal("1 1/2 tazas de arroz")).toBe(308);
    expect(kcal("120 g de pechuga de pollo")).toBe(198);
    expect(kcal("Huevos revueltos (3)")).toBe(216);
    expect(kcal("½ taza de frijoles")).toBe(113);
    expect(kcal("1/3 de aguacate")).toBe(80);
    expect(kcal("2 tortillas de maíz")).toBe(120);
    expect(kcal("1 cucharadita de aceite de oliva")).toBe(40);
  });

  it("es exacto solo si todo trae cantidad", () => {
    expect(estimateItem("10 almendras").exact).toBe(true);
    expect(estimateItem("Avena (1/2 taza) con leche descremada").exact).toBe(false);
  });

  it("separa ingredientes unidos con «con», «y» o comas", () => {
    expect(kcal("Avena (1/2 taza) con leche descremada")).toBe(235);
    expect(kcal("2 huevos y 2 tortillas")).toBe(264);
  });

  it("convierte cucharadas a partir de la taza", () => {
    expect(kcal("2 cucharadas de granola")).toBe(56);
  });
});

describe("platillos", () => {
  it("un platillo no suma además sus ingredientes", () => {
    expect(kcal("Quesadillas de queso panela (2)")).toBe(300);
  });

  it("sin cantidad usa una porción típica y lo marca", () => {
    const e = estimateItem("Filete de pescado empapelado con verduras");
    expect(e.kcal).toBeGreaterThan(150);
    expect(e.kcal).toBeLessThan(300);
    expect(e.exact).toBe(false);
    expect(e.known).toBe(true);
  });
});

describe("equivalentes (SMAE)", () => {
  it("usa las kcal de cada grupo", () => {
    expect(kcal("2 equivalentes de cereal")).toBe(140);
    expect(kcal("1 fruta")).toBe(60);
    expect(kcal("1 eq. de AOA de bajo aporte de grasa")).toBe(55);
    expect(kcal("1 AOA muy bajo en grasa")).toBe(40);
    expect(kcal("Grasa: 2")).toBe(90);
    expect(kcal("3 verduras")).toBe(75);
    expect(kcal("1 leche descremada")).toBe(95);
    expect(estimateItem("2 equivalentes de cereal").exact).toBe(true);
  });
});

describe("sin calorías o desconocido", () => {
  it("agua, café o té solos valen 0", () => {
    expect(estimateItem("Agua natural al gusto")).toMatchObject({ kcal: 0, known: true });
    expect(kcal("Café negro sin azúcar")).toBe(2);
  });

  it("lo que no reconoce queda como desconocido", () => {
    expect(estimateItem("Algo rarísimo xyz")).toMatchObject({ kcal: 0, known: false });
  });
});

describe("comidas", () => {
  it("suma los renglones y avisa si hay desconocidos", () => {
    const m = estimateMeal(["10 almendras", "1 manzana", "Algo rarísimo"]);
    expect(m.kcal).toBe(165);
    expect(m.unknown).toEqual(["Algo rarísimo"]);
  });

  it("asigna la categoría según el nombre de la comida", () => {
    expect(mealCategoryFor("Desayuno")).toBe("BREAKFAST");
    expect(mealCategoryFor("Colación matutina")).toBe("SNACK");
    expect(mealCategoryFor("Comida")).toBe("LUNCH");
    expect(mealCategoryFor("Cena")).toBe("DINNER");
    expect(mealCategoryFor("Pre-entreno")).toBe("SNACK");
  });
});

describe("platillos con acompañantes", () => {
  it("la cantidad al final aplica al platillo completo", () => {
    expect(kcal("Chilaquiles verdes con pollo (1 taza)")).toBe(300);
  });
  it("lo separado por coma sí se suma", () => {
    expect(kcal("2 huevos a la mexicana, 1 tortilla de maíz")).toBe(280);
    expect(kcal("Molletes con pico de gallo")).toBe(400);
  });
});
