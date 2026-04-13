export function parseDateOnly(date: string): Date {
  const parts = date.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new Error(`Invalid date-only string: ${date}`);
  }

  return new Date(Date.UTC(year, month - 1, day));
}

export function formatDateOnly(date: Date): string {
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const day = `${date.getUTCDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function addUtcDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export function addUtcYears(date: Date, years: number): Date {
  const targetYear = date.getUTCFullYear() + years;
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const daysInMonth = new Date(Date.UTC(targetYear, month + 1, 0)).getUTCDate();

  return new Date(Date.UTC(targetYear, month, Math.min(day, daysInMonth)));
}

export function differenceInUtcCalendarDays(from: Date, to: Date): number {
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor((startOfUtcDay(to).getTime() - startOfUtcDay(from).getTime()) / oneDay);
}

export function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function isWithinInclusiveRange(date: Date, start: Date, end: Date): boolean {
  const value = startOfUtcDay(date).getTime();
  return value >= startOfUtcDay(start).getTime() && value <= startOfUtcDay(end).getTime();
}
