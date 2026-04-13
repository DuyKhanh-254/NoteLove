import type { LoveDaysPageData } from "@/lib/love-days";
import { SparkIcon } from "./icons";
import { LoveDaysMilestoneCard } from "./love-days-milestone-card";

type LoveDaysTimelineProps = {
  timeline: LoveDaysPageData["timeline"];
};

export function LoveDaysTimeline({ timeline }: LoveDaysTimelineProps) {
  return (
    <section className="love-days-page__timeline">
      <div className="love-days-page__timeline-head">
        <h2 className="love-days-page__timeline-title">{timeline.title}</h2>
        <div className="love-days-page__timeline-eyebrow">
          <SparkIcon />
          <span>{timeline.eyebrow}</span>
        </div>
      </div>

      <div className="love-days-page__timeline-rail">
        <svg
          aria-hidden="true"
          className="love-days-page__timeline-curve"
          preserveAspectRatio="none"
          viewBox="0 0 1200 120"
        >
          <path d="M0 26C280 92 920 92 1200 26" />
        </svg>

        <div className="love-days-page__timeline-cards">
          {timeline.cards.map((card, index) => (
            <LoveDaysMilestoneCard card={card} index={index} key={`${card.label}-${card.targetDateLabel}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
