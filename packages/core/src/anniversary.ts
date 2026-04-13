import {
  addUtcDays,
  addUtcYears,
  differenceInUtcCalendarDays,
  formatDateOnly,
  parseDateOnly
} from "./date";

export type AnniversaryMilestoneDefinition =
  | { id: string; label: string; kind: "days"; value: number }
  | { id: string; label: string; kind: "years"; value: number };

export type MilestoneStatus = AnniversaryMilestoneDefinition & {
  complete: boolean;
  targetDate: string;
  daysUntil: number;
};

export type RelationshipSnapshot = {
  currentDay: number;
  daysTogetherLabel: string;
  startDate: string;
  nextMilestone: MilestoneStatus | null;
  milestones: MilestoneStatus[];
};

export const anniversaryMilestones: readonly AnniversaryMilestoneDefinition[] = [
  { id: "100-days", label: "100", kind: "days", value: 100 },
  { id: "200-days", label: "200", kind: "days", value: 200 },
  { id: "1-year", label: "1y", kind: "years", value: 1 },
  { id: "500-days", label: "500", kind: "days", value: 500 },
  { id: "2-years", label: "2y", kind: "years", value: 2 },
  { id: "800-days", label: "800", kind: "days", value: 800 },
  { id: "3-years", label: "3y", kind: "years", value: 3 },
  { id: "1000-days", label: "1000", kind: "days", value: 1000 },
  { id: "1200-days", label: "1200", kind: "days", value: 1200 },
  { id: "4-years", label: "4y", kind: "years", value: 4 },
  { id: "1500-days", label: "1500", kind: "days", value: 1500 },
  { id: "1800-days", label: "1800", kind: "days", value: 1800 },
  { id: "5-years", label: "5y", kind: "years", value: 5 }
] as const;

export function getRelationshipDayCount(startDate: string, referenceDate: Date = new Date()): number {
  const start = parseDateOnly(startDate);
  const diff = differenceInUtcCalendarDays(start, referenceDate);

  return Math.max(diff + 1, 0);
}

function getMilestoneTargetDate(startDate: string, definition: AnniversaryMilestoneDefinition): string {
  const start = parseDateOnly(startDate);

  if (definition.kind === "days") {
    return formatDateOnly(addUtcDays(start, definition.value - 1));
  }

  return formatDateOnly(addUtcYears(start, definition.value));
}

export function buildMilestoneTimeline(
  startDate: string,
  referenceDate: Date = new Date()
): MilestoneStatus[] {
  return anniversaryMilestones
    .map((milestone) => {
      const targetDate = getMilestoneTargetDate(startDate, milestone);
      const target = parseDateOnly(targetDate);
      const daysUntil = differenceInUtcCalendarDays(referenceDate, target);

      return {
        ...milestone,
        targetDate,
        daysUntil,
        complete: daysUntil < 0
      };
    })
    .sort((left, right) => left.targetDate.localeCompare(right.targetDate));
}

export function buildRelationshipSnapshot(
  startDate: string,
  referenceDate: Date = new Date()
): RelationshipSnapshot {
  const milestones = buildMilestoneTimeline(startDate, referenceDate);
  const nextMilestone = milestones.find((milestone) => !milestone.complete) ?? null;
  const currentDay = getRelationshipDayCount(startDate, referenceDate);

  return {
    currentDay,
    daysTogetherLabel: currentDay === 1 ? "Day 1 together" : `Day ${currentDay} together`,
    startDate,
    nextMilestone,
    milestones
  };
}

