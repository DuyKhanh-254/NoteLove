import type { LoveDaysMilestoneCard as LoveDaysMilestoneCardData } from "@/lib/love-days";
import { LockIcon } from "./icons";

type LoveDaysMilestoneCardProps = {
  card: LoveDaysMilestoneCardData;
  index: number;
};

export function LoveDaysMilestoneCard({ card, index }: LoveDaysMilestoneCardProps) {
  return (
    <article
      className={`love-days-milestone-card ${card.rotationClass} love-days-milestone-card--${card.status} ${
        index % 2 === 1 ? "love-days-milestone-card--offset" : ""
      }`}
    >
      <div className="love-days-milestone-card__frame">
        <div className="love-days-milestone-card__image">
          {card.imageUrl ? (
            <img
              alt={card.altText ?? `${card.label} memory`}
              className="love-days-milestone-card__photo"
              src={card.imageUrl}
            />
          ) : card.status === "locked" ? (
            <span className="love-days-milestone-card__lock">
              <LockIcon />
            </span>
          ) : (
            <div className="love-days-milestone-card__graphic">
              <span>{card.label}</span>
            </div>
          )}

          {card.status === "complete" || card.status === "current" ? (
            <span className="love-days-milestone-card__badge">Done</span>
          ) : null}
        </div>

        <div className="love-days-milestone-card__caption">
          <p className="love-days-milestone-card__label">{card.label}</p>
          <p className="love-days-milestone-card__note">{card.note}</p>
        </div>
      </div>
      <span className="love-days-milestone-card__pin" aria-hidden="true" />
    </article>
  );
}
