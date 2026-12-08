import { hourIn, isISODate, todayIn, type ISODate } from "./domain/dates";

/** Zona horaria del dispositivo: "hoy" es el día local de quien registra. */
export function timeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Mexico_City";
}

export function today(): ISODate {
  return todayIn(timeZone());
}

export function currentHour(): number {
  return hourIn(timeZone());
}

/** Lee ?fecha=YYYY-MM-DD; si falta o es inválida usa hoy. */
export function resolveDate(param: string | null | undefined): ISODate {
  return isISODate(param) ? param : today();
}
