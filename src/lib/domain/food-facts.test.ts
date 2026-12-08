import { describe, expect, it } from "vitest";
import { displayFoodName, isBarcode, kcalFor, parseFoodFact, safeImageUrl, sanitizeQuery, suggestedQuantities } from "./food-facts";

describe("Open Food Facts", () => {
  it("convierte un producto con kcal por 100 ml", () => {
    const f = parseFoodFact({
      code: "7501055300075",
      product_name: "Coca-Cola",
      brands: ["xx:Coca-Cola"],
      serving_size: "355ml",
      serving_quantity: 355,
      nutriments: { "energy-kcal_100g": 30 },
    });
    expect(f).toMatchObject({ name: "Coca-Cola", brand: "Coca-Cola", kcalPer100: 30, unit: "ml", servingQuantity: 355 });
    expect(f?.url).toBe("https://mx.openfoodfacts.org/producto/7501055300075");
  });

  it("prefiere el nombre en español y convierte kJ a kcal", () => {
    const f = parseFoodFact({ code: "1", product_name: "Oats", product_name_es: "Avena", nutriments: { "energy-kj_100g": 1570 } });
    expect(f?.name).toBe("Avena");
    expect(f?.kcalPer100).toBe(375.2);
    expect(f?.unit).toBe("g");
  });

  it("descarta productos sin kcal o sin nombre", () => {
    expect(parseFoodFact({ code: "1", product_name: "X", nutriments: {} })).toBeNull();
    expect(parseFoodFact({ code: "1", nutriments: { "energy-kcal_100g": 10 } })).toBeNull();
  });

  it("calcula kcal por cantidad", () => {
    expect(kcalFor(355, 30)).toBe(107);
    expect(kcalFor(0, 30)).toBe(0);
    expect(kcalFor(40, 375.2)).toBe(150);
  });

  it("sugiere cantidades sin duplicados", () => {
    expect(suggestedQuantities({ servingQuantity: 30, unit: "g" })).toEqual([30, 50, 100, 150]);
    expect(suggestedQuantities({ servingQuantity: 355, unit: "ml" })).toEqual([250, 355, 600]);
  });

  it("limpia la consulta y detecta códigos de barras", () => {
    expect(sanitizeQuery('avena "quaker" countries:mx')).toBe("avena quaker countries mx");
    expect(isBarcode("7501055300075")).toBe(true);
    expect(isBarcode("avena")).toBe(false);
  });

  it("nombre con marca", () => {
    expect(displayFoodName({ name: "Avena", brand: "Quaker" })).toBe("Avena (Quaker)");
    expect(displayFoodName({ name: "Coca-Cola", brand: "Coca-Cola" })).toBe("Coca-Cola");
  });
});

describe("safeImageUrl", () => {
  it("acepta solo https de openfoodfacts.org", () => {
    expect(safeImageUrl("https://images.openfoodfacts.org/images/products/1.jpg")).toBe("https://images.openfoodfacts.org/images/products/1.jpg");
    expect(safeImageUrl("http://images.openfoodfacts.org/x.jpg")).toBeNull();
    expect(safeImageUrl("https://openfoodfacts.org.evil.com/x.jpg")).toBeNull();
    expect(safeImageUrl("javascript:alert(1)")).toBeNull();
    expect(safeImageUrl(null)).toBeNull();
  });
});
