import { describe, expect, it } from "vitest";
import {
  buildBirthdayEntriesForYears,
  buildUpcomingCalendarAgenda,
  describeDaysUntil
} from "@ka/core";

describe("reminder logic", () => {
  it("creates both the seven-day reminder and the birthday entry", () => {
    const entries = buildBirthdayEntriesForYears(
      {
        birthDate: "1995-08-18",
        id: "partner-1",
        name: "An",
        role: "partner"
      },
      [2026],
      {
        reminderDaysBefore: 7
      }
    );

    expect(entries).toEqual([
      expect.objectContaining({
        date: "2026-08-11",
        kind: "birthday-reminder",
        title: "Plan An's birthday"
      }),
      expect.objectContaining({
        date: "2026-08-18",
        kind: "birthday",
        title: "An's birthday"
      })
    ]);
  });

  it("builds an agenda with birthdays, anniversaries, and Vietnam holidays in range", () => {
    const agenda = buildUpcomingCalendarAgenda({
      birthdays: [
        {
          birthDate: "1995-04-20",
          id: "partner-1",
          name: "An",
          role: "partner"
        }
      ],
      relationshipStartDate: "2024-04-15",
      referenceDate: new Date("2026-04-10T00:00:00.000Z"),
      horizonDays: 30
    });

    expect(agenda.map((entry) => entry.kind)).toContain("birthday-reminder");
    expect(agenda.map((entry) => entry.kind)).toContain("birthday");
    expect(agenda.map((entry) => entry.kind)).toContain("anniversary");
    expect(agenda.some((entry) => entry.kind === "holiday")).toBe(true);
  });

  it("describes relative reminder timing in human language", () => {
    const referenceDate = new Date("2026-04-13T00:00:00.000Z");

    expect(describeDaysUntil("2026-04-13", referenceDate)).toBe("Today");
    expect(describeDaysUntil("2026-04-14", referenceDate)).toBe("Tomorrow");
    expect(describeDaysUntil("2026-04-20", referenceDate)).toBe("In 7 days");
  });
});
