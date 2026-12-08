import { hourIn, isISODate, todayIn, type ISODate } from "./domain/dates";

export const APP_TIMEZONE = process.env.APP_TIMEZONE || "America/Mexico_City";

export function today(): ISODate {
  return todayIn(APP_TIMEZONE);
}

export function currentHour(): number {
  return hourIn(APP_TIMEZONE);
}

/** Lee ?fecha=YYYY-MM-DD; si falta o es inválida usa hoy. */
export function resolveDate(param: string | string[] | undefined): ISODate {
  const value = Array.isArray(param) ? param[0] : param;
  return isISODate(value) ? value : today();
}
