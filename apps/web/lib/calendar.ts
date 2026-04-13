import {
  addUtcDays,
  buildBirthdayEntriesForYears,
  buildCalendarMonthGrid,
  buildRelationshipAnniversaryEntriesForYears,
  differenceInUtcCalendarDays,
  formatDateOnly,
  getCalendarMonthGridRange,
  getVietnamHolidayEntries,
  parseDateOnly,
  startOfUtcDay
} from "@ka/core";
import type { CalendarEntry, Tables } from "@ka/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getLatestPhotoMemory } from "@/lib/wall";

const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const vietnameseMonthNames = [
  "Một",
  "Hai",
  "Ba",
  "Tư",
  "Năm",
  "Sáu",
  "Bảy",
  "Tám",
  "Chín",
  "Mười",
  "Mười Một",
  "Mười Hai"
] as const;
const shortMonthBadges = [
  "Th01",
  "Th02",
  "Th03",
  "Th04",
  "Th05",
  "Th06",
  "Th07",
  "Th08",
  "Th09",
  "Th10",
  "Th11",
  "Th12"
] as const;

type CalendarCardIcon = "bell" | "cake" | "calendar" | "heart";

export type CalendarScreenEntry = CalendarEntry & {
  sourceInitials?: string | undefined;
  sourceName?: string | undefined;
};

export type CalendarMonthCellView = {
  date: string;
  dayNumber: string;
  entries: CalendarScreenEntry[];
  featuredEntry?: CalendarScreenEntry | undefined;
  hasBirthday: boolean;
  hasCustomEvent: boolean;
  hasReminder: boolean;
  isCurrentMonth: boolean;
  isSunday: boolean;
  isToday: boolean;
  tone: "featured" | "plain" | "soft";
};

export type CalendarReminderCard = {
  badgeLabel: string;
  description: string;
  emphasis: CalendarEntry["emphasis"];
  icon: CalendarCardIcon;
  id: string;
  sourceInitials?: string | undefined;
  sourceName?: string | undefined;
  title: string;
};

export type CalendarStickySummary = {
  lines: string[];
  title: string;
};

export type CalendarPhotoMemoryCard = {
  altText: string;
  imageUrl?: string | undefined;
  placeholderLabel: string;
  rotationDeg: number;
  subtitle: string;
  title: string;
};

export type CalendarPageData = {
  defaultCustomEventDate: string;
  month: {
    cells: CalendarMonthCellView[];
    currentQueryValue: string;
    nextHref: string;
    previousHref: string;
    subtitle: string;
    title: string;
    weekdayLabels: readonly string[];
  };
  reminders: {
    cards: CalendarReminderCard[];
    photo: CalendarPhotoMemoryCard;
    sticky: CalendarStickySummary;
  };
};

type CalendarPageDataOptions = {
  coupleId: string;
  currentUserId: string;
  members: Tables<"couple_members">[];
  month: Date;
  relationshipSettings: Tables<"relationship_settings">;
};

function getMonthHeading(month: Date): string {
  return `Tháng ${vietnameseMonthNames[month.getUTCMonth()]}`;
}

function getMonthSubtitle(month: Date): string {
  return `MÙA CỦA NHỮNG LỜI YÊU THƯƠNG • ${month.getUTCFullYear()}`;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function isSameUtcMonth(left: Date, right: Date): boolean {
  return (
    left.getUTCFullYear() === right.getUTCFullYear() &&
    left.getUTCMonth() === right.getUTCMonth()
  );
}

function formatMonthParam(month: Date): string {
  const year = month.getUTCFullYear();
  const numericMonth = `${month.getUTCMonth() + 1}`.padStart(2, "0");
  return `${year}-${numericMonth}`;
}

export function parseCalendarMonthParam(monthParam?: string): Date {
  if (!monthParam || !/^\d{4}-\d{2}$/.test(monthParam)) {
    const today = new Date();
    return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  }

  const [yearPart, monthPart] = monthParam.split("-");
  const year = Number(yearPart);
  const month = Number(monthPart);

  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    const today = new Date();
    return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  }

  return new Date(Date.UTC(year, month - 1, 1));
}

function shiftUtcMonth(month: Date, delta: number): Date {
  return new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + delta, 1));
}

function getInclusiveYears(start: Date, end: Date): number[] {
  const years: number[] = [];

  for (let year = start.getUTCFullYear(); year <= end.getUTCFullYear(); year += 1) {
    years.push(year);
  }

  return years;
}

function mapHolidayEmphasis(category: Tables<"holiday_dates">["category"]): CalendarEntry["emphasis"] {
  if (category === "public") {
    return "accent";
  }

  return "warm";
}

function mapFallbackHolidayTitle(entry: CalendarEntry): string {
  if (entry.title === "International Women's Day") {
    return "Ngày Quốc tế Phụ nữ";
  }

  if (entry.title === "Vietnamese Women's Day") {
    return "Ngày Phụ nữ Việt Nam";
  }

  if (entry.title === "Vietnamese Family Day") {
    return "Ngày Gia đình Việt Nam";
  }

  return entry.title;
}

function getEntryPriority(entry: CalendarScreenEntry): number {
  switch (entry.kind) {
    case "holiday":
      return 5;
    case "anniversary":
      return 4;
    case "birthday":
      return 3;
    case "custom":
      return 2;
    case "birthday-reminder":
      return 1;
    default:
      return 0;
  }
}

function sortEntries(entries: readonly CalendarScreenEntry[]): CalendarScreenEntry[] {
  return [...entries].sort((left, right) => {
    const prioritySort = getEntryPriority(right) - getEntryPriority(left);

    if (prioritySort !== 0) {
      return prioritySort;
    }

    return left.title.localeCompare(right.title);
  });
}

function getPrimaryFeaturedEntry(
  entries: readonly CalendarScreenEntry[]
): CalendarScreenEntry | undefined {
  const sortedEntries = sortEntries(entries);

  return sortedEntries.find((entry) => entry.kind === "holiday" || entry.kind === "anniversary");
}

function formatEntryBadgeLabel(date: string, referenceDate: Date): string {
  const difference = differenceInUtcCalendarDays(referenceDate, parseDateOnly(date));

  if (difference <= 0) {
    return difference === 0 ? "Hôm nay" : "Đã qua";
  }

  if (difference === 1) {
    return "Ngày mai";
  }

  if (difference <= 14) {
    return `Trong ${difference} ngày`;
  }

  const parsed = parseDateOnly(date);
  return `${`${parsed.getUTCDate()}`.padStart(2, "0")} ${shortMonthBadges[parsed.getUTCMonth()]}`;
}

function mapReminderIcon(entry: CalendarScreenEntry): CalendarCardIcon {
  switch (entry.kind) {
    case "birthday":
      return "cake";
    case "birthday-reminder":
      return "bell";
    case "holiday":
    case "anniversary":
      return "heart";
    default:
      return "calendar";
  }
}

function buildStickyLines(entries: readonly CalendarScreenEntry[]): string[] {
  return entries.slice(0, 3).map((entry) => {
    const badge = formatEntryBadgeLabel(entry.date, startOfUtcDay(new Date()));
    return `${badge} • ${entry.title}`;
  });
}

function mapReminderDescription(entry: CalendarScreenEntry): string {
  return entry.description ?? "A gentle reminder is waiting here.";
}

function buildPhotoCard(
  latestPhoto: Awaited<ReturnType<typeof getLatestPhotoMemory>>
): CalendarPhotoMemoryCard {
  if (!latestPhoto) {
    return {
      altText: "A blank instant-print frame waiting for a shared memory.",
      placeholderLabel: "Awaiting your next film frame",
      rotationDeg: 2,
      subtitle: "Pin a photo on the wall to keep it here too.",
      title: "Một góc kỷ niệm"
    };
  }

  return {
    altText: latestPhoto.altText ?? "Latest shared memory photo.",
    imageUrl: latestPhoto.imageUrl,
    placeholderLabel: latestPhoto.dateText ?? "Latest pinned memory",
    rotationDeg: latestPhoto.rotationDeg,
    subtitle: latestPhoto.dateText ?? "Pinned from your memory wall",
    title: "Kỷ niệm gần đây"
  };
}

export async function getCalendarPageData({
  coupleId,
  currentUserId,
  members,
  month,
  relationshipSettings
}: CalendarPageDataOptions): Promise<CalendarPageData> {
  const supabase = await createServerSupabaseClient();
  const today = startOfUtcDay(new Date());
  const monthRange = getCalendarMonthGridRange(month);
  const agendaReferenceDate = isSameUtcMonth(month, today)
    ? today
    : new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1));
  const agendaEnd = addUtcDays(agendaReferenceDate, 120);
  const queryStart =
    monthRange.start.getTime() < agendaReferenceDate.getTime() ? monthRange.start : agendaReferenceDate;
  const queryEnd = monthRange.end.getTime() > agendaEnd.getTime() ? monthRange.end : agendaEnd;
  const yearsNeeded = getInclusiveYears(queryStart, queryEnd);

  const [customEventsResult, holidayDatesResult, latestPhoto] = await Promise.all([
    supabase
      .from("calendar_events")
      .select("*")
      .eq("couple_id", coupleId)
      .gte("event_date", formatDateOnly(queryStart))
      .lte("event_date", formatDateOnly(queryEnd))
      .order("event_date", { ascending: true }),
    supabase
      .from("holiday_dates")
      .select("*")
      .eq("country_code", relationshipSettings.holiday_region)
      .gte("holiday_date", formatDateOnly(queryStart))
      .lte("holiday_date", formatDateOnly(queryEnd))
      .order("holiday_date", { ascending: true }),
    getLatestPhotoMemory(coupleId)
  ]);

  if (customEventsResult.error) {
    throw new Error(`Failed to load calendar events: ${customEventsResult.error.message}`);
  }

  if (holidayDatesResult.error) {
    throw new Error(`Failed to load holiday dates: ${holidayDatesResult.error.message}`);
  }

  const presentHolidayYears = new Set(
    holidayDatesResult.data.map((row) => parseDateOnly(row.holiday_date).getUTCFullYear())
  );

  const holidayEntries: CalendarScreenEntry[] = [
    ...holidayDatesResult.data.map((row) => ({
      date: row.holiday_date,
      description: row.english_name,
      emphasis: mapHolidayEmphasis(row.category),
      id: row.id,
      kind: "holiday" as const,
      title: row.local_name
    })),
    ...yearsNeeded
      .filter((year) => !presentHolidayYears.has(year))
      .flatMap((year) => getVietnamHolidayEntries(year))
      .map((entry) => ({
        ...entry,
        title: mapFallbackHolidayTitle(entry)
      }))
  ];

  const birthdayEntries: CalendarScreenEntry[] = members
    .filter((member) => member.birth_date)
    .flatMap((member) =>
      buildBirthdayEntriesForYears(
        {
          birthDate: member.birth_date ?? "",
          id: member.id,
          name: member.display_name,
          role: member.user_id === currentUserId ? "self" : "partner"
        },
        yearsNeeded,
        {
          reminderDaysBefore: relationshipSettings.birthday_reminder_days_before
        }
      ).map((entry) => ({
        ...entry,
        sourceInitials: getInitials(member.display_name),
        sourceName: member.display_name
      }))
    );

  const anniversaryEntries: CalendarScreenEntry[] = buildRelationshipAnniversaryEntriesForYears(
    relationshipSettings.relationship_start_date,
    yearsNeeded
  );

  const customEntries: CalendarScreenEntry[] = customEventsResult.data.map((row) => ({
    date: row.event_date,
    description: row.description ?? undefined,
    emphasis: "neutral",
    id: row.id,
    kind: "custom" as const,
    title: row.title
  }));

  const allEntries = [
    ...holidayEntries,
    ...birthdayEntries,
    ...anniversaryEntries,
    ...customEntries
  ];

  const monthCells = buildCalendarMonthGrid(month, allEntries, today).map((cell) => {
    const sortedEntries = sortEntries(cell.entries as CalendarScreenEntry[]);
    const featuredEntry = getPrimaryFeaturedEntry(sortedEntries);
    const hasCustomEvent = sortedEntries.some((entry) => entry.kind === "custom");
    const hasBirthday = sortedEntries.some((entry) => entry.kind === "birthday");
    const hasReminder = sortedEntries.some((entry) => entry.kind === "birthday-reminder");
    const tone: CalendarMonthCellView["tone"] = featuredEntry
      ? "featured"
      : hasCustomEvent
        ? "soft"
        : "plain";

    return {
      date: cell.date,
      dayNumber: cell.dayNumber,
      entries: sortedEntries,
      featuredEntry,
      hasBirthday,
      hasCustomEvent,
      hasReminder,
      isCurrentMonth: cell.isCurrentMonth,
      isSunday: cell.isWeekend,
      isToday: cell.isToday,
      tone
    };
  });

  const reminderFeed = allEntries
    .filter((entry) => {
      const eventDate = parseDateOnly(entry.date);
      return eventDate.getTime() >= agendaReferenceDate.getTime() && eventDate.getTime() <= agendaEnd.getTime();
    })
    .sort((left, right) => {
      const dateSort = left.date.localeCompare(right.date);

      if (dateSort !== 0) {
        return dateSort;
      }

      return getEntryPriority(right) - getEntryPriority(left);
    });

  const fallbackFeed =
    reminderFeed.length > 0
      ? reminderFeed
      : monthCells.flatMap((cell) => cell.entries).sort((left, right) => left.date.localeCompare(right.date));

  const reminderCards = fallbackFeed.slice(0, 2).map((entry) => ({
    badgeLabel: formatEntryBadgeLabel(entry.date, agendaReferenceDate),
    description: mapReminderDescription(entry),
    emphasis: entry.emphasis,
    icon: mapReminderIcon(entry),
    id: entry.id,
    sourceInitials: entry.sourceInitials,
    sourceName: entry.sourceName,
    title: entry.title
  }));

  return {
    defaultCustomEventDate: isSameUtcMonth(month, today) ? formatDateOnly(today) : formatDateOnly(month),
    month: {
      cells: monthCells,
      currentQueryValue: formatMonthParam(month),
      nextHref: `/app/calendar?month=${formatMonthParam(shiftUtcMonth(month, 1))}`,
      previousHref: `/app/calendar?month=${formatMonthParam(shiftUtcMonth(month, -1))}`,
      subtitle: getMonthSubtitle(month),
      title: getMonthHeading(month),
      weekdayLabels
    },
    reminders: {
      cards: reminderCards,
      photo: buildPhotoCard(latestPhoto),
      sticky: {
        lines: buildStickyLines(fallbackFeed),
        title: "Little plans"
      }
    }
  };
}
