import type { BirthdayPerson, CalendarEntry } from "@ka/types";
import {
  addUtcDays,
  differenceInUtcCalendarDays,
  formatDateOnly,
  isWithinInclusiveRange,
  parseDateOnly,
  startOfUtcDay
} from "./date";

type HolidayDefinition = {
  slug: string;
  title: string;
  month: number;
  day: number;
  description: string;
  emphasis: CalendarEntry["emphasis"];
};

const vietnamHolidayDefinitions: readonly HolidayDefinition[] = [
  {
    slug: "new-year",
    title: "New Year's Day",
    month: 1,
    day: 1,
    description: "A fresh start to a new year together.",
    emphasis: "neutral"
  },
  {
    slug: "valentines-day",
    title: "Valentine's Day",
    month: 2,
    day: 14,
    description: "A romantic day widely celebrated across Vietnam.",
    emphasis: "warm"
  },
  {
    slug: "international-womens-day",
    title: "International Women's Day",
    month: 3,
    day: 8,
    description: "A meaningful celebration with strong cultural weight in Vietnam.",
    emphasis: "warm"
  },
  {
    slug: "reunification-day",
    title: "Reunification Day",
    month: 4,
    day: 30,
    description: "A Vietnamese public holiday.",
    emphasis: "accent"
  },
  {
    slug: "labour-day",
    title: "International Workers' Day",
    month: 5,
    day: 1,
    description: "A public holiday often paired with a long weekend.",
    emphasis: "neutral"
  },
  {
    slug: "vietnamese-family-day",
    title: "Vietnamese Family Day",
    month: 6,
    day: 28,
    description: "A fitting built-in moment for shared memories.",
    emphasis: "warm"
  },
  {
    slug: "national-day",
    title: "National Day",
    month: 9,
    day: 2,
    description: "Vietnam's National Day.",
    emphasis: "accent"
  },
  {
    slug: "vietnamese-womens-day",
    title: "Vietnamese Women's Day",
    month: 10,
    day: 20,
    description: "A warm gift-giving date celebrated widely in Vietnam.",
    emphasis: "warm"
  }
] as const;

export type CalendarMonthCell = {
  date: string;
  dayNumber: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  entries: CalendarEntry[];
};

function getAnnualDateForYear(sourceDate: string, year: number): Date {
  const parsed = parseDateOnly(sourceDate);

  return new Date(Date.UTC(year, parsed.getUTCMonth(), parsed.getUTCDate()));
}

export function getVietnamHolidayEntries(year: number): CalendarEntry[] {
  return [...vietnamHolidayDefinitions]
    .sort((left, right) => left.month - right.month || left.day - right.day)
    .map((holiday) => ({
      id: `${holiday.slug}-${year}`,
      kind: "holiday" as const,
      title: holiday.title,
      date: formatDateOnly(new Date(Date.UTC(year, holiday.month - 1, holiday.day))),
      description: holiday.description,
      emphasis: holiday.emphasis
    }));
}

function getNextAnnualDate(sourceDate: string, referenceDate: Date): Date {
  const currentYear = referenceDate.getUTCFullYear();
  const currentYearDate = getAnnualDateForYear(sourceDate, currentYear);
  const parsed = parseDateOnly(sourceDate);

  if (currentYearDate.getTime() >= startOfUtcDay(referenceDate).getTime()) {
    return currentYearDate;
  }

  return new Date(Date.UTC(currentYear + 1, parsed.getUTCMonth(), parsed.getUTCDate()));
}

export function buildBirthdayReminderEntries(
  person: BirthdayPerson,
  referenceDate: Date = new Date()
): CalendarEntry[] {
  const birthday = getNextAnnualDate(person.birthDate, referenceDate);
  const reminderDate = addUtcDays(birthday, -7);
  const birthdayDate = formatDateOnly(birthday);

  return [
    {
      id: `${person.id}-birthday-reminder-${birthdayDate}`,
      kind: "birthday-reminder",
      title: `Plan ${person.name}'s birthday`,
      date: formatDateOnly(reminderDate),
      description: `Seven-day reminder for ${person.name}'s birthday.`,
      emphasis: "warm"
    },
    {
      id: `${person.id}-birthday-${birthdayDate}`,
      kind: "birthday",
      title: `${person.name}'s birthday`,
      date: birthdayDate,
      description: `Celebrate ${person.name} on the day.`,
      emphasis: person.role === "partner" ? "warm" : "accent"
    }
  ];
}

export function buildBirthdayEntriesForYears(
  person: BirthdayPerson,
  years: readonly number[],
  options?: {
    reminderDaysBefore?: number;
    includeBirthdayEntry?: boolean;
  }
): CalendarEntry[] {
  const reminderDaysBefore = options?.reminderDaysBefore ?? 7;
  const includeBirthdayEntry = options?.includeBirthdayEntry ?? true;

  return [...years]
    .sort((left, right) => left - right)
    .flatMap((year) => {
      const birthday = getAnnualDateForYear(person.birthDate, year);
      const birthdayDate = formatDateOnly(birthday);
      const entries: CalendarEntry[] = [];

      if (reminderDaysBefore > 0) {
        entries.push({
          id: `${person.id}-birthday-reminder-${birthdayDate}`,
          kind: "birthday-reminder",
          title: `Plan ${person.name}'s birthday`,
          date: formatDateOnly(addUtcDays(birthday, reminderDaysBefore * -1)),
          description: `${reminderDaysBefore}-day reminder for ${person.name}'s birthday.`,
          emphasis: "warm"
        });
      }

      if (includeBirthdayEntry) {
        entries.push({
          id: `${person.id}-birthday-${birthdayDate}`,
          kind: "birthday",
          title: `${person.name}'s birthday`,
          date: birthdayDate,
          description: `Celebrate ${person.name} on the day.`,
          emphasis: person.role === "partner" ? "warm" : "accent"
        });
      }

      return entries;
    });
}

export function buildRelationshipAnniversaryEntriesForYears(
  relationshipStartDate: string,
  years: readonly number[]
): CalendarEntry[] {
  return [...years]
    .sort((left, right) => left - right)
    .map((year) => {
      const anniversaryDate = getAnnualDateForYear(relationshipStartDate, year);

      return {
        id: `relationship-anniversary-${formatDateOnly(anniversaryDate)}`,
        kind: "anniversary" as const,
        title: "Relationship anniversary",
        date: formatDateOnly(anniversaryDate),
        description: "Another year of shared memories together.",
        emphasis: "warm" as const
      };
    });
}

export function getCalendarMonthGridRange(month: Date): {
  start: Date;
  end: Date;
  cellCount: number;
} {
  const monthStart = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1));
  const monthEnd = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0));
  const leadingDays = (monthStart.getUTCDay() + 6) % 7;
  const trailingDays = 6 - ((monthEnd.getUTCDay() + 6) % 7);
  const naturalCellCount = leadingDays + monthEnd.getUTCDate() + trailingDays;
  const cellCount = naturalCellCount <= 35 ? 35 : 42;

  return {
    start: addUtcDays(monthStart, leadingDays * -1),
    end: addUtcDays(monthStart, cellCount - leadingDays - 1),
    cellCount
  };
}

export function buildCalendarMonthGrid(
  month: Date,
  entries: readonly CalendarEntry[],
  today: Date = new Date()
): CalendarMonthCell[] {
  const range = getCalendarMonthGridRange(month);
  const entryMap = new Map<string, CalendarEntry[]>();

  entries.forEach((entry) => {
    const existing = entryMap.get(entry.date);

    if (existing) {
      existing.push(entry);
      return;
    }

    entryMap.set(entry.date, [entry]);
  });

  return Array.from({ length: range.cellCount }, (_, index) => {
    const date = addUtcDays(range.start, index);
    const dateKey = formatDateOnly(date);

    return {
      date: dateKey,
      dayNumber: `${date.getUTCDate()}`.padStart(2, "0"),
      isCurrentMonth: date.getUTCMonth() === month.getUTCMonth(),
      isToday: dateKey === formatDateOnly(today),
      isWeekend: date.getUTCDay() === 0,
      entries: entryMap.get(dateKey) ?? []
    };
  });
}

export function buildUpcomingCalendarAgenda(options: {
  birthdays: BirthdayPerson[];
  relationshipStartDate: string;
  referenceDate?: Date;
  horizonDays?: number;
}): CalendarEntry[] {
  const referenceDate = options.referenceDate ?? new Date();
  const horizonDays = options.horizonDays ?? 120;
  const rangeEnd = addUtcDays(referenceDate, horizonDays);
  const currentYear = referenceDate.getUTCFullYear();
  const nextYear = currentYear + 1;
  const anniversaryDate = getNextAnnualDate(options.relationshipStartDate, referenceDate);

  const entries = [
    ...getVietnamHolidayEntries(currentYear),
    ...getVietnamHolidayEntries(nextYear),
    ...options.birthdays.flatMap((birthday) =>
      buildBirthdayReminderEntries(birthday, referenceDate)
    ),
    {
      id: `relationship-anniversary-${formatDateOnly(anniversaryDate)}`,
      kind: "anniversary" as const,
      title: "Relationship anniversary",
      date: formatDateOnly(anniversaryDate),
      description: "Mark the day your counter rolls into another year together.",
      emphasis: "warm" as const
    }
  ];

  return entries
    .filter((entry) => {
      const eventDate = parseDateOnly(entry.date);
      return isWithinInclusiveRange(eventDate, referenceDate, rangeEnd);
    })
    .sort((left, right) => {
      const dateSort = left.date.localeCompare(right.date);

      if (dateSort !== 0) {
        return dateSort;
      }

      return left.title.localeCompare(right.title);
    });
}

export function describeDaysUntil(date: string, referenceDate: Date = new Date()): string {
  const diff = differenceInUtcCalendarDays(referenceDate, parseDateOnly(date));

  if (diff === -1) {
    return "Yesterday";
  }

  if (diff < -1) {
    return `${Math.abs(diff)} days ago`;
  }

  if (diff === 0) {
    return "Today";
  }

  if (diff === 1) {
    return "Tomorrow";
  }

  return `In ${diff} days`;
}
