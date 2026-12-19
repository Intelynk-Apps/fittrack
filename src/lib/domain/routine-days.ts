/** Días de las rutinas: 0 = lunes … 6 = domingo, igual que `weekdayIndex`. */

export const WEEKDAY_INITIALS = ["L", "M", "M", "J", "V", "S", "D"] as const;
export const WEEKDAY_NAMES = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"] as const;
const SHORT = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

/** Las rutinas que tocan ese día, en el orden en que vienen. */
export function routinesForDay<T extends { weekdays: number[] }>(routines: T[], weekday: number): T[] {
  return routines.filter((r) => r.weekdays.includes(weekday));
}

/** "Lun, Mié y Vie", "Lunes a viernes", "Todos los días" o "" si no tiene días. */
export function formatWeekdays(days: number[]): string {
  const set = [...new Set(days)].filter((d) => d >= 0 && d <= 6).sort((a, b) => a - b);
  if (!set.length) return "";
  if (set.length === 7) return "Todos los días";
  if (set.join() === "0,1,2,3,4") return "Lunes a viernes";
  if (set.join() === "5,6") return "Fines de semana";
  const names = set.map((d) => SHORT[d]);
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}`;
}
