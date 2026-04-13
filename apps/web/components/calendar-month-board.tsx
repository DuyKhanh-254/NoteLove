import Link from "next/link";
import type { CalendarPageData } from "@/lib/calendar";
import { BellIcon, CakeIcon, ChevronLeftIcon, ChevronRightIcon, HeartIcon } from "./icons";

type CalendarMonthBoardProps = {
  month: CalendarPageData["month"];
};

function buildAriaLabel(dayNumber: string, entriesCount: number): string {
  if (entriesCount === 0) {
    return `Day ${dayNumber}`;
  }

  if (entriesCount === 1) {
    return `Day ${dayNumber}, 1 event`;
  }

  return `Day ${dayNumber}, ${entriesCount} events`;
}

export function CalendarMonthBoard({ month }: CalendarMonthBoardProps) {
  return (
    <section className="calendar-month">
      <div className="calendar-month__header">
        <div className="calendar-month__copy">
          <h1 className="calendar-month__title">{month.title}</h1>
          <p className="calendar-month__subtitle">{month.subtitle}</p>
        </div>

        <div className="calendar-month__navigation" aria-label="Calendar month navigation">
          <Link
            aria-label="View previous month"
            className="calendar-month__nav-button"
            href={month.previousHref}
          >
            <ChevronLeftIcon />
          </Link>
          <Link
            aria-label="View next month"
            className="calendar-month__nav-button"
            href={month.nextHref}
          >
            <ChevronRightIcon />
          </Link>
        </div>
      </div>

      <div className="calendar-month__board">
        <div className="calendar-month__weekday-row">
          {month.weekdayLabels.map((label) => (
            <span
              className={`calendar-month__weekday ${
                label === "Sun" ? "calendar-month__weekday--sunday" : ""
              }`}
              key={label}
            >
              {label}
            </span>
          ))}
        </div>

        <div className="calendar-month__grid">
          {month.cells.map((cell) => (
            <article
              aria-label={buildAriaLabel(cell.dayNumber, cell.entries.length)}
              className={`calendar-month__day calendar-month__day--${cell.tone} ${
                cell.isCurrentMonth ? "" : "calendar-month__day--outside"
              } ${cell.isSunday ? "calendar-month__day--sunday" : ""} ${
                cell.isToday ? "calendar-month__day--today" : ""
              }`}
              key={cell.date}
              title={cell.entries.map((entry) => entry.title).join(" • ")}
            >
              <span className="calendar-month__day-number">{cell.dayNumber}</span>

              <div className="calendar-month__day-body">
                {cell.featuredEntry ? (
                  <>
                    <HeartIcon className="calendar-month__featured-icon" />
                    <span className="calendar-month__featured-label">{cell.featuredEntry.title}</span>
                  </>
                ) : null}

                {!cell.featuredEntry && cell.hasBirthday ? (
                  <CakeIcon className="calendar-month__indicator-icon calendar-month__indicator-icon--cake" />
                ) : null}

                {!cell.featuredEntry && !cell.hasBirthday && cell.hasReminder ? (
                  <BellIcon className="calendar-month__indicator-icon calendar-month__indicator-icon--bell" />
                ) : null}

                {cell.hasCustomEvent ? <span className="calendar-month__dot" /> : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
