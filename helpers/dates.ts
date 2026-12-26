// Los días se guardan como "AAAA-MM-DD" en la hora del teléfono (no en UTC).
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Al mediodía, para que los cambios de horario no muevan el día. */
export function dayDate(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(key: string, n: number) {
  const d = dayDate(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** Lunes de la semana de ese día. */
export const weekStart = (key: string) => addDays(key, -((dayDate(key).getDay() + 6) % 7));

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Crear un formateador es lento; se hacen una sola vez.
const LONG = new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "short" });
const SHORT = new Intl.DateTimeFormat("es", { day: "numeric", month: "short" });
const WEEKDAY = new Intl.DateTimeFormat("es", { weekday: "long" });
const NUM = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 1 });

export function dayLabel(key: string, today: string) {
  if (key === today) return "Hoy";
  if (key === addDays(today, -1)) return "Ayer";
  return cap(LONG.format(dayDate(key)));
}

export const shortDate = (key: string) => SHORT.format(dayDate(key));
export const weekday = (key: string) => cap(WEEKDAY.format(dayDate(key)));
export const fmt = (n: number) => NUM.format(n);
