import { SparkIcon } from "./icons";
import { ScrapbookPolaroid, ScrapbookStickyNote } from "./scrapbook-primitives";

type LoveDaysPreviewProps = {
  compact?: boolean;
};

const milestoneCards = [
  { title: "100", subtitle: "First milestone" },
  { title: "200", subtitle: "Another page" },
  { title: "1Y", subtitle: "A full year" },
  { title: "500", subtitle: "A larger chapter" }
] as const;

export function LoveDaysPreview({ compact = false }: LoveDaysPreviewProps) {
  return (
    <section
      className={`love-days-preview ${compact ? "love-days-preview--compact" : ""}`}
      id={compact ? undefined : "love-days"}
    >
      <div className="preview-head">
        <div>
          <p className="section-eyebrow">Love Days</p>
          <h2 className="preview-title">Milestones on a timeline</h2>
        </div>
        <div className="love-days-preview__spark">
          <SparkIcon />
          <span>Milestones</span>
        </div>
      </div>

      <div className="love-days-preview__hero">
        <p className="love-days-preview__intro">We have been together</p>
        <div className="love-days-preview__count-wrap">
          <strong className="love-days-preview__count">0000</strong>
          <div className="love-days-preview__badge">Happy days</div>
        </div>
        <p className="love-days-preview__subcopy">
          The counter, anniversary rail, and sticky-note emotions should feel editorial, not mechanical.
        </p>
      </div>

      <div className="love-days-preview__timeline">
        <div className="love-days-preview__curve" aria-hidden="true" />

        <div className="love-days-preview__cards">
          {milestoneCards.map((card, index) => (
            <div
              className={`love-days-preview__milestone ${
                index % 2 === 1 ? "love-days-preview__milestone--offset" : ""
              }`}
              key={card.title}
            >
              <ScrapbookPolaroid
                placeholderLabel="Milestone memory"
                subtitle={card.subtitle}
                title={card.title}
              />
            </div>
          ))}

          <div className="love-days-preview__milestone love-days-preview__milestone--offset love-days-preview__milestone--locked">
            <ScrapbookPolaroid
              locked
              muted
              placeholderLabel="Locked milestone"
              subtitle="Future chapter"
              title="2Y"
            />
          </div>
        </div>
      </div>

      {!compact ? (
        <div className="love-days-preview__note">
          <ScrapbookStickyNote
            body="A handwritten line should still feel personal, even when the page is empty."
            caption="Reserved for future memories"
          />
        </div>
      ) : null}
    </section>
  );
}
