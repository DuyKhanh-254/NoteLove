export function CalendarPageLoading() {
  return (
    <main aria-busy="true" className="calendar-page calendar-page--loading" data-testid="calendar-page-loading">
      <div className="calendar-page__layout">
        <section className="calendar-month">
          <div className="calendar-month__header">
            <div className="calendar-month__copy">
              <span className="route-loading-block route-loading-block--title" />
              <span className="route-loading-block route-loading-block--line" />
            </div>
            <div className="calendar-month__navigation" aria-hidden="true">
              <span className="route-loading-block route-loading-block--circle" />
              <span className="route-loading-block route-loading-block--circle" />
            </div>
          </div>

          <div className="calendar-month__board">
            <div className="calendar-month__weekday-row">
              {Array.from({ length: 7 }, (_, index) => (
                <span className="route-loading-block route-loading-block--weekday" key={index} />
              ))}
            </div>

            <div className="calendar-month__grid">
              {Array.from({ length: 35 }, (_, index) => (
                <article className="calendar-month__day calendar-month__day--plain" key={index}>
                  <span className="route-loading-block route-loading-block--day-number" />
                  <span className="route-loading-block route-loading-block--day-detail" />
                </article>
              ))}
            </div>
          </div>
        </section>

        <aside className="calendar-reminders">
          <section className="calendar-reminders__panel">
            <div className="calendar-reminders__header">
              <div className="calendar-reminders__heading">
                <span className="route-loading-block route-loading-block--line route-loading-block--short" />
                <span className="route-loading-block route-loading-block--pill" />
              </div>
              <span className="route-loading-block route-loading-block--button" />
            </div>

            <div className="calendar-reminders__stack">
              {Array.from({ length: 2 }, (_, index) => (
                <article className="calendar-reminder-card" key={index}>
                  <div className="calendar-reminder-card__avatar">
                    <span className="route-loading-block route-loading-block--dot" />
                  </div>
                  <div className="calendar-reminder-card__copy">
                    <span className="route-loading-block route-loading-block--line" />
                    <span className="route-loading-block route-loading-block--line route-loading-block--short" />
                  </div>
                </article>
              ))}

              <aside className="calendar-reminders__sticky">
                <span className="route-loading-block route-loading-block--line route-loading-block--short" />
                <span className="route-loading-block route-loading-block--line" />
                <span className="route-loading-block route-loading-block--line" />
              </aside>
            </div>
          </section>

          <article className="calendar-photo-card">
            <div className="calendar-photo-card__frame">
              <span className="route-loading-block route-loading-block--photo" />
              <span className="route-loading-block route-loading-block--line route-loading-block--short" />
            </div>
          </article>
        </aside>
      </div>
    </main>
  );
}
