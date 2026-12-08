/**
 * Estima las kcal de un renglón del plan de dieta ("Avena (1/2 taza) con leche
 * descremada", "2 equivalentes de cereal", "10 almendras") con la tabla de
 * `food-table.ts`. Todo es local: no sale nada del dispositivo.
 */
import type { MealCategory } from "./constants";
import { EQUIVALENTS, FOODS, type Food, type Unit } from "./food-table";

export interface ItemEstimate {
  kcal: number;
  /** reconoció al menos un alimento */
  known: boolean;
  /** todos los alimentos traían cantidad (o son equivalentes) */
  exact: boolean;
}

export interface MealEstimate {
  kcal: number;
  exact: boolean;
  /** renglones que no reconoció */
  unknown: string[];
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const WORD_NUMBERS: Record<string, number> = {
  "un cuarto": 0.25, "un tercio": 1 / 3, media: 0.5, medio: 0.5, una: 1, uno: 1, un: 1, dos: 2, tres: 3,
  cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12,
};
const FRACTION_CHARS: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };

const QTY = String.raw`(?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔]?|[½¼¾⅓⅔]|un cuarto|un tercio|media|medio|una|uno|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce)`;

/** "1 1/2", "½", "1,5", "media" → número. */
export function parseQuantity(raw: string): number | null {
  const s = norm(raw);
  if (s in WORD_NUMBERS) return WORD_NUMBERS[s];
  let m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = s.match(/^(\d+)\/(\d+)$/);
  if (m) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : null;
  m = s.match(/^(\d+(?:[.,]\d+)?)?\s*([½¼¾⅓⅔])?$/);
  if (m && (m[1] || m[2])) return (m[1] ? Number(m[1].replace(",", ".")) : 0) + (m[2] ? FRACTION_CHARS[m[2]] : 0);
  return null;
}

type AnyUnit = Unit | "g" | "ml" | "oz" | "vaso";
const UNIT_WORDS: [RegExp, AnyUnit][] = [
  [/^(?:tazas?)$/, "taza"],
  [/^(?:vasos?)$/, "vaso"],
  [/^(?:piezas?|pzas?|pz|filetes?|unidad(?:es)?)$/, "pieza"],
  [/^(?:cucharaditas?|cditas?)$/, "cdita"],
  [/^(?:cucharadas?|cdas?)$/, "cda"],
  [/^(?:rebanadas?|rodajas?)$/, "rebanada"],
  [/^(?:gramos?|grs?|g)$/, "g"],
  [/^(?:mililitros?|ml)$/, "ml"],
  [/^(?:latas?)$/, "lata"],
  [/^(?:onzas?|oz)$/, "oz"],
  [/^(?:platos?)$/, "plato"],
  [/^(?:punados?)$/, "punado"],
  [/^(?:scoops?|medidas?)$/, "scoop"],
];
const UNIT = String.raw`(?:tazas?|vasos?|piezas?|pzas?|pz|filetes?|unidad(?:es)?|cucharaditas?|cditas?|cucharadas?|cdas?|rebanadas?|rodajas?|gramos?|grs?|g|mililitros?|ml|latas?|onzas?|oz|platos?|punados?|scoops?|medidas?)`;

const toUnit = (word: string | undefined): AnyUnit | null => {
  if (!word) return null;
  const w = norm(word).replace(/\.$/, "");
  return UNIT_WORDS.find(([re]) => re.test(w))?.[1] ?? null;
};

/** kcal de `qty` `unit` de un alimento; null si la unidad no aplica. */
function kcalOf(food: Food, qty: number, unit: AnyUnit | null): number | null {
  const u = food.u;
  switch (unit) {
    case "g":
    case "ml":
      if (food.g !== undefined) return (qty * food.g) / 100;
      return u.taza !== undefined ? (qty / 240) * u.taza : null;
    case "oz":
      return food.g !== undefined ? (qty * 28.35 * food.g) / 100 : null;
    case "vaso":
    case "taza":
      if (u.taza !== undefined) return qty * u.taza;
      return u.cda !== undefined ? qty * u.cda * 16 : null;
    case "cda":
      if (u.cda !== undefined) return qty * u.cda;
      if (u.cdita !== undefined) return qty * u.cdita * 3;
      return u.taza !== undefined ? (qty * u.taza) / 16 : null;
    case "cdita":
      if (u.cdita !== undefined) return qty * u.cdita;
      if (u.cda !== undefined) return (qty * u.cda) / 3;
      return u.taza !== undefined ? (qty * u.taza) / 48 : null;
    case "plato":
      if (u.plato !== undefined) return qty * u.plato;
      return u.taza !== undefined ? qty * u.taza * 1.5 : null;
    case "punado":
      if (u.punado !== undefined) return qty * u.punado;
      return food.g !== undefined ? (qty * 30 * food.g) / 100 : null;
    case null:
    case "pieza":
      if (u.pieza !== undefined) return qty * u.pieza;
      // "2 rebanadas" sin unidad explícita: cuenta en la unidad de la porción típica
      return unit === null ? qty * defaultKcal(food) : null;
    default:
      return u[unit] !== undefined ? qty * u[unit] : null;
  }
}

function defaultKcal(food: Food): number {
  const [qty, unit] = food.def;
  if (unit === "g") return food.g !== undefined ? (qty * food.g) / 100 : 0;
  const per = food.u[unit];
  if (per !== undefined) return qty * per;
  return kcalOf(food, qty, unit) ?? 0;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MATCHERS = FOODS.flatMap((food) =>
  food.names.map((name) => ({
    food,
    re: new RegExp(String.raw`(?<![\p{L}\d])` + name.split(" ").map((w) => escape(w) + "(?:es|s)?").join(" ") + String.raw`(?![\p{L}\d])`, "u"),
  })),
);

/** Busca los alimentos del texto; el más largo gana y un platillo tapa sus ingredientes. */
function findFoods(text: string): { food: Food; start: number }[] {
  const found: { food: Food; start: number; end: number }[] = [];
  for (const { food, re } of MATCHERS) {
    const m = re.exec(text);
    if (m) found.push({ food, start: m.index, end: m.index + m[0].length });
  }
  found.sort((a, b) => b.end - b.start - (a.end - a.start));
  const picked: typeof found = [];
  for (const c of found) {
    if (picked.some((p) => p.food === c.food || (c.start < p.end && p.start < c.end))) continue;
    picked.push(c);
  }
  const dishes = picked.filter((p) => p.food.dish);
  return (dishes.length ? dishes : picked).sort((a, b) => a.start - b.start);
}

const GROUP = String.raw`(cereal(?:es)?|frutas?|verduras?|leguminosas?|aoa|alimentos? de origen animal|leches?|grasas?|aceites?|azucar(?:es)?)`;
const EQ_WORD = String.raw`(?:eq\.?|equiv\.?|equivalentes?|porcion(?:es)?|racion(?:es)?)`;
const EQ_A = new RegExp(String.raw`^(${QTY})\s*${EQ_WORD}?\s*(?:de\s+)?${GROUP}(?![\p{L}])(.*)$`, "u");
const EQ_B = new RegExp(String.raw`^${GROUP}(?![\p{L}])([^:\d]*)[:\-]?\s*(${QTY})\s*${EQ_WORD}?$`, "u");

/** kcal por equivalente según el grupo y lo que lo acompaña ("bajo aporte de grasa"). */
function equivalentKcal(group: string, rest: string): number {
  const e = EQUIVALENTS;
  if (group.startsWith("cereal")) return /con grasa/.test(rest) ? e.cerealConGrasa : e.cereal;
  if (group.startsWith("fruta")) return e.fruta;
  if (group.startsWith("verdura")) return e.verdura;
  if (group.startsWith("leguminosa")) return e.leguminosa;
  if (group === "aoa" || group.startsWith("alimento")) {
    if (/muy bajo/.test(rest)) return e.aoaMuyBajo;
    if (/bajo/.test(rest)) return e.aoaBajo;
    if (/alto/.test(rest)) return e.aoaAlto;
    return e.aoaModerado;
  }
  if (group.startsWith("leche")) {
    if (/semi/.test(rest)) return e.lecheSemidescremada;
    if (/descremada|light/.test(rest)) return e.lecheDescremada;
    if (/con azucar/.test(rest)) return e.lecheConAzucar;
    if (/entera/.test(rest)) return e.lecheEntera;
    return e.lecheSemidescremada;
  }
  if (group.startsWith("grasa") || group.startsWith("aceite")) return /con proteina/.test(rest) ? e.grasaConProteina : e.grasa;
  return /con grasa/.test(rest) ? e.azucarConGrasa : e.azucar;
}

function equivalents(part: string): number | null {
  let m = part.match(EQ_A);
  if (m) {
    const qty = parseQuantity(m[1]);
    return qty === null ? null : qty * equivalentKcal(m[2], m[3]);
  }
  m = part.match(EQ_B);
  if (m) {
    const qty = parseQuantity(m[3]);
    return qty === null ? null : qty * equivalentKcal(m[1], m[2]);
  }
  return null;
}

const QTY_UNIT = new RegExp(String.raw`(?<![\p{L}\d/])(${QTY})(?:\s*(${UNIT})\.?)?(?![\p{L}\d])`, "u");

/**
 * Separa "A con B y C, D" sin cortar lo que va entre paréntesis. Si un grupo
 * empieza con un platillo ("Chilaquiles verdes con pollo (1 taza)"), lo que va
 * con «con» es parte del platillo y no se separa.
 */
function splitParts(text: string): string[] {
  const groups: string[] = [];
  const masked = text.replace(/\([^)]*\)/g, (g) => `\u0000${groups.push(g) - 1}\u0000`);
  const restore = (p: string) => p.replace(/\u0000(\d+)\u0000/g, (_, i) => groups[Number(i)]).trim();
  return masked
    .split(/\s+y\s+|\s+e\s+|,(?!\d)|\s\+\s|;|\s\/\s/)
    .flatMap((group) => {
      const pieces = group.split(/\s+con\s+/);
      const head = pieces[0].replace(/\u0000\d+\u0000/g, " ");
      return pieces.length > 1 && findFoods(head).some((x) => x.food.dish) ? [group] : pieces;
    })
    .map(restore)
    .filter(Boolean);
}

function estimatePart(part: string): { kcal: number; known: boolean; exact: boolean } {
  const eq = equivalents(part);
  if (eq !== null) return { kcal: eq, known: true, exact: true };

  // La cantidad puede venir entre paréntesis ("Avena (1/2 taza)") o en el texto ("1/2 taza de avena").
  let qty: number | null = null;
  let unit: AnyUnit | null = null;
  for (const g of part.match(/\(([^)]*)\)/g) ?? []) {
    const m = g.slice(1, -1).trim().match(new RegExp(String.raw`^(${QTY})\s*(${UNIT})?\.?`, "u"));
    if (m) {
      qty = parseQuantity(m[1]);
      unit = toUnit(m[2]);
      break;
    }
  }
  const outside = part.replace(/\([^)]*\)/g, " ");
  if (qty === null) {
    const m = outside.match(QTY_UNIT);
    if (m) {
      qty = parseQuantity(m[1]);
      unit = toUnit(m[2]);
    }
  }
  // "sin azúcar" no debe contar el azúcar
  const foods = findFoods(outside.replace(/\bsin\s+\p{L}+/gu, " "));
  if (!foods.length) return { kcal: 0, known: false, exact: false };

  let kcal = 0;
  let exact = true;
  foods.forEach(({ food }, i) => {
    const withQty = i === 0 && qty !== null ? kcalOf(food, qty, unit) : null;
    if (withQty !== null) kcal += withQty;
    else {
      kcal += defaultKcal(food);
      exact = false;
    }
  });
  return { kcal, known: true, exact };
}

export function estimateItem(text: string): ItemEstimate {
  const parts = splitParts(norm(text)).map(estimatePart);
  const known = parts.filter((p) => p.known);
  if (!known.length) return { kcal: 0, known: false, exact: false };
  return { kcal: Math.round(known.reduce((s, p) => s + p.kcal, 0)), known: true, exact: known.every((p) => p.exact) };
}

export function estimateMeal(items: string[]): MealEstimate {
  let kcal = 0;
  let exact = true;
  const unknown: string[] = [];
  for (const item of items) {
    const e = estimateItem(item);
    if (!e.known) unknown.push(item);
    else {
      kcal += e.kcal;
      exact &&= e.exact;
    }
  }
  return { kcal, exact: exact && !unknown.length, unknown };
}

/** "Colación matutina" → SNACK, para registrar la comida del plan. */
export function mealCategoryFor(name: string): MealCategory {
  const n = norm(name);
  if (/desayuno/.test(n)) return "BREAKFAST";
  if (/cena/.test(n)) return "DINNER";
  if (/comida|almuerzo/.test(n)) return "LUNCH";
  return "SNACK";
}
