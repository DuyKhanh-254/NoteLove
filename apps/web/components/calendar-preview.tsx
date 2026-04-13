import { ChevronLeftIcon, ChevronRightIcon, HeartIcon } from "./icons";
import { ScrapbookPolaroid, ScrapbookStickyNote } from "./scrapbook-primitives";

type CalendarPreviewProps = {
  compact?: boolean;
};

const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const dayCells = ["26", "27", "28", "29", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31"] as const;

export function CalendarPreview({ compact = false }: CalendarPreviewProps) {
  return (
    <section
      className={`calendar-preview ${compact ? "calendar-preview--compact" : ""}`}
      id={compact ? undefined : "calendar"}
    >
      <div className="preview-head">
        <div>
          <p className="section-eyebrow">Calendar</p>
          <h2 className="preview-title">Warm date keeping</h2>
        </div>
        <div className="preview-switches" aria-hidden="true">
          <span className="preview-icon-button">
            <ChevronLeftIcon />
          </span>
          <span className="preview-icon-button">
            <ChevronRightIcon />
          </span>
        </div>
      </div>

      <div className="calendar-preview__layout">
        <div className="calendar-preview__month">
          <div className="calendar-preview__month-head">
            <div>
              <h3 className="calendar-preview__month-title">March</h3>
              <p className="calendar-preview__month-copy">A soft place for birthdays and holidays.</p>
            </div>
          </div>

          <div className="calendar-preview__grid">
            {weekdayLabels.map((label) => (
              <span className="calendar-preview__weekday" key={label}>
                {label}
              </span>
            ))}

            {dayCells.map((day, index) => {
              const accentClass =
                day === "08"
                  ? "calendar-preview__day--heart"
                  : day === "20"
                    ? "calendar-preview__day--soft"
                    : "";

              return (
                <div className={`calendar-preview__day ${accentClass}`} key={`${index}-${day}`}>
                  <span>{day}</span>
                  {day === "08" ? <HeartIcon className="calendar-preview__heart-icon" /> : null}
                  {day === "20" ? <span className="calendar-preview__dot" /> : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="calendar-preview__rail">
          <div className="calendar-preview__reminder">
            <p className="calendar-preview__reminder-title">Upcoming reminders</p>
            <p className="calendar-preview__reminder-copy">
              Birthdays, holidays, and plans will gather here with soft emphasis instead of loud utility chrome.
            </p>
          </div>

          <ScrapbookStickyNote
            body="Gift ideas, flowers, and little plans can live here when reminders arrive."
          />

          {!compact ? (
            <ScrapbookPolaroid
              placeholderLabel="Pinned memory"
              subtitle="Future celebration"
              title="Photo keepsake"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}
