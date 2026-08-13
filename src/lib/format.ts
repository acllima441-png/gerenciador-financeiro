export function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

/**
 * Dates in this app are date-only (no meaningful time-of-day) and stored as
 * UTC midnight. Formatting must pin timeZone to UTC too, otherwise a negative
 * UTC offset (e.g. America/Sao_Paulo) rolls the displayed date back by one day.
 */
export function formatDate(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(d);
}

export function toDateInputValue(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toISOString().slice(0, 10);
}

/** Days between UTC-midnight `date` and UTC-midnight today (negative = overdue). */
export function daysUntil(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  const startOfTodayUTC = new Date();
  startOfTodayUTC.setUTCHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setUTCHours(0, 0, 0, 0);
  return Math.round((target.getTime() - startOfTodayUTC.getTime()) / 86400000);
}
