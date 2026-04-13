import { describe, expect, it } from "vitest";
import { buildMilestoneTimeline } from "@ka/core";

describe("milestone logic", () => {
  it("sorts milestones chronologically even when day and year milestones interleave", () => {
    const milestones = buildMilestoneTimeline("2024-01-01", new Date("2024-01-15T00:00:00.000Z"));

    expect(milestones.map((milestone) => milestone.id)).toEqual([
      "100-days",
      "200-days",
      "1-year",
      "500-days",
      "2-years",
      "800-days",
      "1000-days",
      "3-years",
      "1200-days",
      "4-years",
      "1500-days",
      "1800-days",
      "5-years"
    ]);
  });

  it("caps year anniversaries correctly for leap-day starts", () => {
    const milestones = buildMilestoneTimeline("2024-02-29", new Date("2025-02-01T00:00:00.000Z"));
    const oneYearMilestone = milestones.find((milestone) => milestone.id === "1-year");

    expect(oneYearMilestone?.targetDate).toBe("2025-02-28");
    expect(oneYearMilestone?.complete).toBe(false);
  });

  it("marks older milestones complete once the target date has passed", () => {
    const milestones = buildMilestoneTimeline("2024-01-01", new Date("2024-07-19T00:00:00.000Z"));
    const oneHundredDays = milestones.find((milestone) => milestone.id === "100-days");
    const twoHundredDays = milestones.find((milestone) => milestone.id === "200-days");

    expect(oneHundredDays?.complete).toBe(true);
    expect(twoHundredDays?.complete).toBe(true);
  });
});
