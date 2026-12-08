/**
 * Lee el texto de un PDF de dieta y lo convierte en un plan por día de la
 * semana. Funciona con los formatos más comunes de nutriólogos:
 *
 *  - Tabla con los días como columnas y las comidas como filas (o al revés).
 *  - Secciones por día ("Lunes", "Día 1", "Lunes a viernes") con comidas dentro.
 *  - Un solo menú sin días: se toma como el mismo plan para toda la semana.
 *
 * Es heurístico: el usuario puede corregir cada día después.
 */

/** Fragmento de texto del PDF; `y` se mide desde arriba de la página. */
export interface PdfTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  page: number;
  /** tamaño de letra aproximado (alto del texto) */
  height?: number;
}

export interface PlanMeal {
  name: string;
  items: string[];
}

export type PlanLayout = "table" | "days" | "same-every-day" | "unknown";

export interface DietPlan {
  version: 1;
  layout: PlanLayout;
  /** 7 días, 0 = lunes … 6 = domingo */
  days: PlanMeal[][];
  /** texto fuera de los días: título, recomendaciones, notas */
  general: string[];
}

export const WEEKDAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;

const DAY_WORD = String.raw`(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|d[ií]a\s*[1-7])`;
const DAY_CONNECTOR = String.raw`\s*(?:,|\by\b|\be\b|\bal?\b|-|–|—|/|&)\s*`;
const DAY_HEADING = new RegExp(String.raw`^(${DAY_WORD}(?:${DAY_CONNECTOR}${DAY_WORD})*)(?![\p{L}\d])\s*[:.\-–—]?\s*(.*)$`, "iu");

const MEAL_WORD = String.raw`(?:desayuno|colaci[oó]n|media\s+ma[nñ]ana|almuerzo|comida|merienda|cena|snack|refrigerio|tentempi[eé]|pre[\s-]?entren(?:o|amiento)|pos(?:t)?[\s-]?entren(?:o|amiento))`;
const MEAL_SUFFIX = String.raw`(?:\s+(?:matutina|vespertina|nocturna|am|pm|[1-4]))?`;
const MEAL_HEADING = new RegExp(String.raw`^(${MEAL_WORD}${MEAL_SUFFIX})\b\s*(?:\([^)]*\))?\s*[:.\-–—]?\s*(.*)$`, "iu");

const NOISE = /^(?:\d{1,3}|p[aá]gina\s*\d+(?:\s*(?:de|\/)\s*\d+)?)$/iu;
const BULLET = /^[•·\-–*▪◦●○■□✓✔]\s*/u;

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function capitalize(s: string): string {
  const clean = s.replace(/\s+/g, " ").trim().toLowerCase();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function dayIndex(word: string): number {
  const w = norm(word).replace(/\s+/g, "");
  const m = w.match(/^dia([1-7])$/);
  if (m) return Number(m[1]) - 1;
  return ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"].indexOf(w);
}

/** "Lunes a viernes" → [0..4]; "Lunes, miércoles y viernes" → [0,2,4]. */
export function parseDayHeading(text: string): { days: number[]; rest: string } | null {
  const m = text.trim().match(DAY_HEADING);
  if (!m) return null;
  const words = [...m[1].matchAll(new RegExp(DAY_WORD, "giu"))].map((w) => ({
    idx: dayIndex(w[0]),
    start: w.index!,
    end: w.index! + w[0].length,
  }));
  const days = new Set<number>([words[0].idx]);
  for (let i = 1; i < words.length; i++) {
    const connector = norm(m[1].slice(words[i - 1].end, words[i].start)).trim();
    if (/^(a|al|-|–|—)$/.test(connector)) for (let d = words[i - 1].idx; d <= words[i].idx; d++) days.add(d);
    days.add(words[i].idx);
  }
  return { days: [...days].sort((a, b) => a - b), rest: m[2].trim() };
}

export function parseMealHeading(text: string): { name: string; rest: string } | null {
  const m = text.trim().match(MEAL_HEADING);
  if (!m) return null;
  return { name: capitalize(m[1]), rest: m[2].trim() };
}

function cleanItem(s: string): string {
  return s.replace(BULLET, "").replace(/\s+/g, " ").trim();
}

// ── Líneas y celdas ─────────────────────────────────────────────────────────

interface Cell {
  text: string;
  left: number;
  right: number;
}

interface Line {
  page: number;
  y: number;
  text: string;
  cells: Cell[];
  items: PdfTextItem[];
}

const LINE_TOLERANCE = 3;
const CELL_GAP = 10;

export function buildLines(items: PdfTextItem[]): Line[] {
  const sorted = items
    .filter((i) => i.str.trim() !== "")
    .sort((a, b) => a.page - b.page || a.y - b.y || a.x - b.x);
  const rows: PdfTextItem[][] = [];
  for (const item of sorted) {
    const row = rows[rows.length - 1];
    if (row && row[0].page === item.page && Math.abs(row[0].y - item.y) <= LINE_TOLERANCE) row.push(item);
    else rows.push([item]);
  }
  return rows.map((row) => {
    row.sort((a, b) => a.x - b.x);
    const cells: Cell[] = [];
    for (const it of row) {
      const last = cells[cells.length - 1];
      if (last && it.x - last.right <= CELL_GAP) {
        last.text += (it.x - last.right > 1 && !last.text.endsWith(" ") ? " " : "") + it.str;
        last.right = Math.max(last.right, it.x + it.width);
      } else {
        cells.push({ text: it.str, left: it.x, right: it.x + it.width });
      }
    }
    for (const c of cells) c.text = c.text.replace(/\s+/g, " ").trim();
    return {
      page: row[0].page,
      y: row[0].y,
      items: row,
      cells: cells.filter((c) => c.text),
      text: cells.map((c) => c.text).join(" ").replace(/\s+/g, " ").trim(),
    };
  });
}

// ── Armado del plan ─────────────────────────────────────────────────────────

class PlanBuilder {
  days: PlanMeal[][] = Array.from({ length: 7 }, () => []);
  general: string[] = [];

  meal(day: number, name: string): PlanMeal {
    let m = this.days[day].find((x) => x.name === name);
    if (!m) {
      m = { name, items: [] };
      this.days[day].push(m);
    }
    return m;
  }

  add(days: number[], meal: string, text: string) {
    const item = cleanItem(text);
    if (!item) return;
    for (const d of days) this.meal(d, meal).items.push(item);
  }

  /** Une un renglón partido ("1 taza de leche" + "descremada") al anterior. */
  append(days: number[], meal: string, text: string, wrapped = isContinuation) {
    const item = cleanItem(text);
    if (!item) return;
    for (const d of days) {
      const m = this.meal(d, meal);
      const last = m.items[m.items.length - 1];
      if (last !== undefined && !BULLET.test(text.trim()) && wrapped(last, item)) m.items[m.items.length - 1] = `${last} ${item}`;
      else m.items.push(item);
    }
  }
}

function isContinuation(prev: string, next: string): boolean {
  if (/[,(]$|\b(de|con|y|o|en|a|al|del|la|el|las|los|sin)$/iu.test(prev)) return true;
  if (/^[(]/.test(next)) return true;
  return /^\p{Ll}/u.test(next) && !/[.;:)]$/.test(prev) && prev.length >= 28;
}

/** En celdas de tabla casi todo salto de renglón es por ancho: se une salvo que empiece con mayúscula o número. */
function isCellContinuation(prev: string, next: string): boolean {
  return isContinuation(prev, next) || /^\p{Ll}/u.test(next);
}

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const DEFAULT_MEAL = "Plan del día";

interface Column {
  center: number;
  left: number;
  right: number;
  /** índice de día o nombre de comida */
  key: number | string;
}

function headerColumns(line: Line): { kind: "day" | "meal"; columns: Column[] } | null {
  if (line.cells.length < 3) return null;
  const dayCols: Column[] = [];
  const mealCols: Column[] = [];
  for (const c of line.cells) {
    const d = parseDayHeading(c.text);
    if (d && !d.rest && d.days.length === 1) dayCols.push({ center: (c.left + c.right) / 2, left: c.left, right: c.right, key: d.days[0] });
    const m = parseMealHeading(c.text);
    if (m && !m.rest) mealCols.push({ center: (c.left + c.right) / 2, left: c.left, right: c.right, key: m.name });
  }
  if (dayCols.length >= 3) return { kind: "day", columns: dayCols };
  if (mealCols.length >= 3) return { kind: "meal", columns: mealCols };
  return null;
}

interface Table {
  kind: "day" | "meal";
  /** inicio (x) de cada columna, en orden; la etiqueta de fila queda a la izquierda de la primera */
  starts: number[];
  keys: (number | string)[];
  colWidth: number;
}

/** Agrupa los inicios de texto (x) que se repiten: en tablas alineadas a la izquierda marcan las columnas. */
function columnStarts(lines: Line[]): number[] {
  const xs = lines.flatMap((l) => l.items.map((i) => i.x)).sort((a, b) => a - b);
  const clusters: { x: number; n: number }[] = [];
  for (const x of xs) {
    const c = clusters[clusters.length - 1];
    if (c && x - c.x <= 3) c.n++;
    else clusters.push({ x, n: 1 });
  }
  return clusters.filter((c) => c.n >= 2).map((c) => c.x);
}

function buildTable(kind: "day" | "meal", header: Column[], body: Line[]): Table {
  const cols = [...header].sort((a, b) => a.center - b.center);
  const gaps = cols.slice(1).map((c, i) => c.center - cols[i].center);
  const colWidth = gaps.length ? Math.min(...gaps) : 100;
  const clusters = columnStarts(body);
  // Texto alineado a la izquierda: cada columna empieza en el último grupo de
  // inicios antes del centro de su encabezado; si no hay, a medio camino del anterior.
  const starts: number[] = [];
  for (const [i, c] of cols.entries()) {
    const prev = i ? starts[i - 1] : -Infinity;
    const midpoint = i ? (cols[i - 1].center + c.center) / 2 : c.center - colWidth / 2;
    const lowerBound = i ? midpoint - colWidth / 2 : c.center - colWidth;
    // El grupo más a la izquierda, si queda lejos del primer encabezado, es la columna de etiquetas.
    const isLabelColumn = (x: number) => i === 0 && x === clusters[0] && x < c.center - colWidth * 0.6;
    const start = clusters.filter((x) => x > prev + 5 && x <= c.center && x >= lowerBound && !isLabelColumn(x)).pop();
    starts.push(start !== undefined ? start - 1 : Math.max(midpoint, prev + 5));
  }
  return { kind, starts, keys: cols.map((c) => c.key), colWidth };
}

function columnOf(t: Table, x: number): number {
  let col = -1;
  for (let i = 0; i < t.starts.length; i++) if (x >= t.starts[i]) col = i;
  return col; // -1 = etiqueta de fila
}

/**
 * pdf.js a veces junta celdas vecinas en un solo fragmento ("Miércoles Molletes…").
 * Si cruza el inicio de otra columna, se corta en el espacio más cercano a ese borde.
 */
function splitAcrossColumns(t: Table, item: PdfTextItem): PdfTextItem[] {
  const col = columnOf(t, item.x);
  const boundary = t.starts[col + 1];
  const end = item.x + item.width;
  if (boundary === undefined || end <= boundary + 2 || item.str.length < 2) return [item];
  const charW = item.width / item.str.length;
  const target = Math.round((boundary - item.x) / charW);
  let cut = -1;
  for (let d = 0; d <= 4 && cut < 0; d++) {
    if (item.str[target - d] === " ") cut = target - d;
    else if (item.str[target + d] === " ") cut = target + d;
  }
  if (cut <= 0) return [item];
  const left = item.str.slice(0, cut);
  const right = item.str.slice(cut + 1);
  const rightX = item.x + (cut + 1) * charW;
  return [
    { ...item, str: left, width: cut * charW },
    ...splitAcrossColumns(t, { ...item, str: right, x: Math.max(rightX, boundary + 1), width: end - rightX }),
  ];
}

function median(values: number[]): number {
  const v = [...values].sort((a, b) => a - b);
  return v.length ? v[Math.floor(v.length / 2)] : 0;
}

function fillTable(b: PlanBuilder, t: Table, rawBody: Line[]) {
  const body = rawBody.map((l) => ({ ...l, items: l.items.flatMap((it) => splitAcrossColumns(t, it)) }));
  // Filas: un salto vertical mayor al interlineado normal separa una fila de la
  // siguiente; también empieza fila nueva cada etiqueta que sea día o comida.
  const fontSizes = body.flatMap((l) => l.items.map((i) => i.height ?? 0)).filter((h) => h > 0);
  const deltas = body.slice(1).map((l, i) => (l.page === body[i].page ? l.y - body[i].y : 0)).filter((d) => d > 0);
  const rowGap = fontSizes.length ? median(fontSizes) * 1.45 : (median(deltas) || 12) * 1.35;
  const isRowHeading = (text: string) => (t.kind === "day" ? parseMealHeading(text) : parseDayHeading(text)) !== null;
  const labelOf = (line: Line) => line.items.filter((it) => columnOf(t, it.x) < 0).map((it) => it.str).join(" ").trim();
  const rows: Line[][] = [];
  let rowHasHeading = false;
  body.forEach((line, i) => {
    const prev = body[i - 1];
    const label = labelOf(line);
    const heading = label !== "" && isRowHeading(label);
    if (!prev || line.page !== prev.page || line.y - prev.y > rowGap || (heading && rowHasHeading)) {
      rows.push([line]);
      rowHasHeading = heading;
    } else {
      rows[rows.length - 1].push(line);
      rowHasHeading ||= heading;
    }
  });

  for (const row of rows) {
    const label: string[] = [];
    const cells: string[][] = t.keys.map(() => []);
    for (const line of row) {
      const parts = new Map<number, PdfTextItem[]>();
      for (const it of line.items) {
        const col = columnOf(t, it.x);
        parts.set(col, [...(parts.get(col) ?? []), it]);
      }
      for (const [col, its] of parts) {
        const text = its.map((i) => i.str).join(" ").replace(/\s+/g, " ").trim();
        if (!text) continue;
        if (col < 0) label.push(text);
        else cells[col].push(text);
      }
    }
    const labelText = label.join(" ");
    if (t.kind === "day") {
      const rowMeal = labelText ? (parseMealHeading(labelText)?.name ?? capitalize(labelText)) : DEFAULT_MEAL;
      cells.forEach((texts, c) => {
        let meal = rowMeal;
        for (const text of texts) {
          // celdas con "Desayuno: …" adentro (con dos puntos, para no confundir "Comida libre")
          const m = /^[^:]{1,30}:/.test(text) || parseMealHeading(text)?.rest === "" ? parseMealHeading(text) : null;
          if (m && m.name !== rowMeal) {
            meal = m.name;
            if (m.rest) b.append([t.keys[c] as number], meal, m.rest, isCellContinuation);
          } else b.append([t.keys[c] as number], meal, m ? m.rest || text : text, isCellContinuation);
        }
      });
    } else {
      const days = parseDayHeading(labelText)?.days;
      cells.forEach((texts, c) => {
        for (const text of texts) {
          if (days) b.append(days, t.keys[c] as string, text, isCellContinuation);
          else b.general.push(cleanItem(text));
        }
      });
    }
  }
}

export function parseDietPlan(items: PdfTextItem[]): DietPlan {
  const lines = buildLines(items).filter((l) => l.text && !NOISE.test(l.text));
  const b = new PlanBuilder();
  const template = new PlanBuilder(); // menú sin días → se copia a toda la semana
  let sawTable = false;
  let sawDays = false;
  let currentDays: number[] | null = null;
  let currentMeal: string | null = null;

  const pushSequential = (text: string) => {
    if (!text) return;
    if (currentDays) b.append(currentDays, currentMeal ?? DEFAULT_MEAL, text);
    else if (currentMeal) template.append([0], currentMeal, text);
    else b.general.push(cleanItem(text));
  };

  const sequential = (text: string) => {
    const d = parseDayHeading(text);
    if (d) {
      currentDays = d.days;
      currentMeal = null;
      sawDays = true;
      if (d.rest) sequential(d.rest);
      return;
    }
    const m = parseMealHeading(text);
    if (m) {
      currentMeal = m.name;
      if (m.rest) pushSequential(m.rest);
      return;
    }
    pushSequential(text);
  };

  for (let i = 0; i < lines.length; i++) {
    const header = headerColumns(lines[i]);
    if (!header) {
      sequential(lines[i].text);
      continue;
    }
    // Cuerpo de la tabla: hasta otro encabezado o un renglón de texto corrido
    // que cruza varias columnas (nota al pie de la tabla).
    let j = i + 1;
    while (j < lines.length && !headerColumns(lines[j])) j++;
    const candidate = lines.slice(i + 1, j);
    const table = buildTable(header.kind, header.columns, candidate);
    const crossesColumns = (l: Line) =>
      l.cells.length === 1 &&
      columnOf(table, l.cells[0].left) <= 0 &&
      l.cells[0].right > (table.starts[columnOf(table, l.cells[0].left) + 2] ?? Infinity);
    // El texto de la tabla va con sangría de celda: un renglón más a la izquierda ya no es de la tabla.
    const tableLeft = Math.min(...candidate.slice(0, 3).flatMap((l) => l.items.map((it) => it.x)));
    const outside = (l: Line) => l.items[0].x < tableLeft - 2;
    const end = candidate.findIndex((l) => crossesColumns(l) || outside(l));
    const body = end < 0 ? candidate : candidate.slice(0, end);
    fillTable(b, table, body);
    j = i + 1 + body.length;
    sawTable = true;
    currentDays = null;
    currentMeal = null;
    i = j - 1;
  }

  const hasTemplate = template.days[0].some((m) => m.items.length);
  let layout: PlanLayout;
  if (sawTable) layout = "table";
  else if (sawDays) layout = "days";
  else if (hasTemplate) layout = "same-every-day";
  else layout = "unknown";

  if (hasTemplate) {
    if (layout === "same-every-day") {
      for (const d of ALL_DAYS) for (const m of template.days[0]) b.meal(d, m.name).items.push(...m.items);
    } else {
      // comidas antes de los días: probablemente indicaciones generales
      for (const m of template.days[0]) b.general.push(`${m.name}: ${m.items.join("; ")}`);
    }
  }

  for (const day of b.days) for (let k = day.length - 1; k >= 0; k--) if (!day[k].items.length) day.splice(k, 1);
  return { version: 1, layout, days: b.days, general: b.general.filter(Boolean).slice(0, 40) };
}

// ── Utilidades para mostrar y editar ────────────────────────────────────────

export function planIsEmpty(plan: DietPlan): boolean {
  return plan.days.every((d) => d.length === 0);
}

export function countPlan(plan: DietPlan): { days: number; meals: number } {
  return {
    days: plan.days.filter((d) => d.length).length,
    meals: Math.max(0, ...plan.days.map((d) => d.length)),
  };
}

export function planSummary(plan: DietPlan): string {
  const { days, meals } = countPlan(plan);
  if (days === 7) return `Leímos tu dieta: los 7 días, hasta ${meals} comidas por día`;
  return `Leímos tu dieta: ${days} de 7 días. Revisa los que faltan en Perfil`;
}

/** Texto editable de un día: "Desayuno: avena" y una línea por alimento. */
export function dayToText(meals: PlanMeal[]): string {
  return meals.map((m) => [`${m.name}:`, ...m.items.map((i) => `- ${i}`)].join("\n")).join("\n\n");
}

export function textToDay(text: string): PlanMeal[] {
  const meals: PlanMeal[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const header = !BULLET.test(line) ? line.match(/^([^:]{1,40}):\s*(.*)$/u) : null;
    if (header) {
      meals.push({ name: header[1].trim(), items: header[2] ? [cleanItem(header[2])] : [] });
      continue;
    }
    if (!meals.length) meals.push({ name: DEFAULT_MEAL, items: [] });
    const item = cleanItem(line);
    if (item) meals[meals.length - 1].items.push(item);
  }
  return meals.filter((m) => m.items.length);
}

export function isDietPlan(value: unknown): value is DietPlan {
  if (!value || typeof value !== "object") return false;
  const v = value as DietPlan;
  return v.version === 1 && Array.isArray(v.days) && v.days.length === 7 && Array.isArray(v.general);
}
