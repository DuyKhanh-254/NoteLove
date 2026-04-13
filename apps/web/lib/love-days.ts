import {
  buildRelationshipSnapshot,
  type MilestoneStatus,
  type RelationshipSnapshot
} from "@ka/core";
import { getLatestPhotoMemory, getPhotoMemories, getSignedCoverImageUrl } from "@/lib/wall";

type LoveDaysMilestoneVisualState = "complete" | "current" | "upcoming" | "locked";

export type LoveDaysMilestoneCard = {
  altText?: string | undefined;
  imageUrl?: string | undefined;
  label: string;
  note: string;
  rotationClass: "love-days-milestone-card--tilt-left" | "love-days-milestone-card--tilt-right";
  status: LoveDaysMilestoneVisualState;
  targetDateLabel: string;
};

export type LoveDaysPageData = {
  cover: {
    configured: boolean;
    imageUrl?: string | undefined;
  };
  hero: {
    accentLabel: string;
    currentDay: string;
    intro: string;
    sinceLabel: string;
  };
  note: {
    body: string;
    caption: string;
  };
  snapshot: RelationshipSnapshot;
  timeline: {
    cards: LoveDaysMilestoneCard[];
    eyebrow: string;
    title: string;
  };
};

export type LoadingExperienceData = {
  coverAlt: string;
  coverImageUrl?: string | undefined;
  quote: string;
  subtitle: string;
  title: string;
};

type LoveDaysPageDataOptions = {
  coupleId: string;
  loadingCoverPath: string | null;
  relationshipStartDate: string;
};

function formatRelationshipStartLabel(startDate: string): string {
  const formatted = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(`${startDate}T00:00:00Z`));

  return `Since ${formatted}`;
}

function formatMilestoneLabel(milestone: MilestoneStatus): string {
  if (milestone.kind === "days") {
    return `${milestone.value} Ngày`;
  }

  return `${milestone.value} Năm`;
}

function formatMilestoneNote(milestone: MilestoneStatus, status: LoveDaysMilestoneVisualState): string {
  const formattedTarget = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(`${milestone.targetDate}T00:00:00Z`));

  if (status === "complete") {
    return `Kept on ${formattedTarget}`;
  }

  if (status === "current") {
    return `Most recent chapter • ${formattedTarget}`;
  }

  if (status === "upcoming") {
    return `Coming on ${formattedTarget}`;
  }

  return `Waiting for ${formattedTarget}`;
}

function getFeaturedMilestones(snapshot: RelationshipSnapshot): MilestoneStatus[] {
  const nextIndex = snapshot.milestones.findIndex((milestone) => !milestone.complete);

  if (nextIndex === -1) {
    return snapshot.milestones.slice(-4);
  }

  const startIndex = Math.max(0, nextIndex - 2);
  const endIndex = Math.min(snapshot.milestones.length, startIndex + 4);
  const adjustedStartIndex = Math.max(0, endIndex - 4);

  return snapshot.milestones.slice(adjustedStartIndex, endIndex);
}

function getMilestoneState(
  milestone: MilestoneStatus,
  snapshot: RelationshipSnapshot
): LoveDaysMilestoneVisualState {
  const nextMilestoneId = snapshot.nextMilestone?.id;
  const completedMilestones = snapshot.milestones.filter((entry) => entry.complete);
  const latestCompletedId = completedMilestones[completedMilestones.length - 1]?.id;

  if (milestone.id === latestCompletedId) {
    return "current";
  }

  if (milestone.complete) {
    return "complete";
  }

  if (milestone.id === nextMilestoneId) {
    return "upcoming";
  }

  return "locked";
}

function buildLoveDaysNote(snapshot: RelationshipSnapshot): LoveDaysPageData["note"] {
  return {
    body: `${snapshot.currentDay} ngày không chỉ là một con số, mà là những lần hai bạn tiếp tục chọn nhau giữa nhịp sống thường ngày.`,
    caption: "Dành cho hai bạn"
  };
}

export async function getLoadingExperienceData(options: {
  coupleId: string;
  loadingCoverPath: string | null;
}): Promise<LoadingExperienceData> {
  const configuredCoverImageUrl = await getSignedCoverImageUrl(options.loadingCoverPath);
  const latestPhoto = configuredCoverImageUrl ? null : await getLatestPhotoMemory(options.coupleId);

  return {
    coverAlt: configuredCoverImageUrl
      ? "Configured loading cover for the couple space."
      : latestPhoto?.altText ?? "Shared couple memory cover art.",
    coverImageUrl: configuredCoverImageUrl ?? latestPhoto?.imageUrl,
    quote: "\"Tình yêu là khi ta cùng nhau già đi.\"",
    subtitle: "Đang sắp xếp lại những mảnh ký ức ấm áp.",
    title: "Ghi lại những khoảnh khắc..."
  };
}

export async function getLoveDaysPageData({
  coupleId,
  loadingCoverPath,
  relationshipStartDate
}: LoveDaysPageDataOptions): Promise<LoveDaysPageData> {
  const snapshot = buildRelationshipSnapshot(relationshipStartDate);
  const featuredMilestones = getFeaturedMilestones(snapshot);
  const photoMemories = await getPhotoMemories(coupleId, {
    limit: Math.max(featuredMilestones.length, 6)
  });
  const configuredCoverImageUrl = await getSignedCoverImageUrl(loadingCoverPath);
  const timelinePhotos = photoMemories.slice(Math.max(0, photoMemories.length - featuredMilestones.length));

  return {
    cover: {
      configured: Boolean(configuredCoverImageUrl),
      imageUrl: configuredCoverImageUrl
    },
    hero: {
      accentLabel: "Ngày hạnh phúc",
      currentDay: `${snapshot.currentDay}`,
      intro: "Chúng mình đã bên nhau",
      sinceLabel: formatRelationshipStartLabel(snapshot.startDate)
    },
    note: buildLoveDaysNote(snapshot),
    snapshot,
    timeline: {
      cards: featuredMilestones.map((milestone, index) => {
        const state = getMilestoneState(milestone, snapshot);
        const photo = timelinePhotos[index];

        return {
          altText: photo?.altText,
          imageUrl: state === "locked" ? undefined : photo?.imageUrl,
          label: formatMilestoneLabel(milestone),
          note: formatMilestoneNote(milestone, state),
          rotationClass:
            index % 2 === 0
              ? "love-days-milestone-card--tilt-left"
              : "love-days-milestone-card--tilt-right",
          status: state,
          targetDateLabel: milestone.targetDate
        };
      }),
      eyebrow: "Kỷ niệm đáng nhớ",
      title: "Hành trình yêu"
    }
  };
}
