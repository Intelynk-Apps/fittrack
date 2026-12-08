/**
 * Fechas como cadenas YYYY-MM-DD ("ISO date"). Toda la aritmética se hace en UTC
 * sobre esas cadenas, así el resultado no depende de la zona horaria del servidor.
 * Regla de negocio: la semana va de lunes 00:00 a domingo 23:59.
 */

export type ISODate = string;

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== "string" || !ISO_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function toUTC(date: ISODate): Date {
  return new Date(`${date}T00:00:00Z`);
}

function fromUTC(d: Date): ISODate {
  return d.toISOString().slice(0, 10);
}

/** Fecha de "hoy" en la zona horaria indicada. */
export function todayIn(timeZone: string, now: Date = new Date()): ISODate {
  // en-CA formatea como YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Hora (0-23) actual en la zona horaria indicada. */
export function hourIn(timeZone: string, now: Date = new Date()): number {
  const h = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }).format(now);
  return Number(h);
}

export function addDays(date: ISODate, days: number): ISODate {
  const d = toUTC(date);
  d.setUTCDate(d.getUTCDate() + days);
  return fromUTC(d);
}

/** 0 = lunes … 6 = domingo */
export function weekdayIndex(date: ISODate): number {
  return (toUTC(date).getUTCDay() + 6) % 7;
}

export interface DateRange {
  start: ISODate;
  end: ISODate; // inclusivo
}

export function weekRange(date: ISODate): DateRange {
  const start = addDays(date, -weekdayIndex(date));
  return { start, end: addDays(start, 6) };
}

export function monthRange(date: ISODate): DateRange {
  const [y, m] = date.split("-").map(Number);
  const start = `${date.slice(0, 7)}-01`;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { start, end: `${date.slice(0, 7)}-${String(last).padStart(2, "0")}` };
}

export function addMonths(date: ISODate, months: number): ISODate {
  const [y, m] = date.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + months, 1));
  return fromUTC(d);
}

/** Todas las fechas entre start y end, ambas incluidas. */
export function eachDay({ start, end }: DateRange): ISODate[] {
  const out: ISODate[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
  return out;
}

const WEEKDAYS_SHORT = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const WEEKDAYS_LONG = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

export function weekdayShort(date: ISODate): string {
  return WEEKDAYS_SHORT[weekdayIndex(date)];
}

/** "Lunes 7 de diciembre" */
export function formatLong(date: ISODate): string {
  const [, m, d] = date.split("-").map(Number);
  return `${WEEKDAYS_LONG[weekdayIndex(date)]} ${d} de ${MONTHS[m - 1]}`;
}

/** "7 dic" */
export function formatShort(date: ISODate): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1].slice(0, 3)}`;
}

/** "diciembre 2026" */
export function formatMonth(date: ISODate): string {
  const [y, m] = date.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}
