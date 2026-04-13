import { describe, expect, it } from "vitest";
import { buildRelationshipSnapshot, getRelationshipDayCount } from "@ka/core";

describe("anniversary calculations", () => {
  it("counts the starting day as day one", () => {
    const referenceDate = new Date("2026-04-13T15:30:00.000Z");

    expect(getRelationshipDayCount("2026-04-13", referenceDate)).toBe(1);
  });

  it("keeps day counts stable across leap-year boundaries", () => {
    const referenceDate = new Date("2025-02-28T12:00:00.000Z");

    expect(getRelationshipDayCount("2024-02-29", referenceDate)).toBe(366);
  });

  it("builds the snapshot label and next milestone from real dates", () => {
    const snapshot = buildRelationshipSnapshot("2024-01-01", new Date("2024-07-18T00:00:00.000Z"));

    expect(snapshot.currentDay).toBe(200);
    expect(snapshot.daysTogetherLabel).toBe("Day 200 together");
    expect(snapshot.nextMilestone?.id).toBe("200-days");
    expect(snapshot.nextMilestone?.targetDate).toBe("2024-07-18");
  });
});
