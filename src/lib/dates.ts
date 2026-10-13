/** Calendar helpers on plain YYYY-MM-DD strings (the player's study days), free of time-zone shifts. */

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function monthStart(day: string): string {
  return `${day.slice(0, 7)}-01`
}

export function addMonths(monthFirstDay: string, n: number): string {
  const d = new Date(`${monthFirstDay}T12:00:00Z`)
  d.setUTCMonth(d.getUTCMonth() + n, 1)
  return d.toISOString().slice(0, 10)
}

export function daysInMonth(monthFirstDay: string): number {
  const d = new Date(`${monthFirstDay}T12:00:00Z`)
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
}

/** 0 = Monday ... 6 = Sunday. */
export function weekdayMon0(day: string): number {
  return (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7
}

/** Monday of the day's week. */
export function weekStart(day: string): string {
  return addDays(day, -weekdayMon0(day))
}

export function fmtDay(day: string, options: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit' }): string {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString('pt-BR', { ...options, timeZone: 'UTC' })
}
