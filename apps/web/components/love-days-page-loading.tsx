export function LoveDaysPageLoading() {
  return (
    <main aria-busy="true" className="love-days-page love-days-page--loading" data-testid="love-days-page-loading">
      <section className="love-days-page__hero">
        <span className="route-loading-block route-loading-block--line route-loading-block--short" />
        <span className="route-loading-block route-loading-block--count" />
        <span className="route-loading-block route-loading-block--sticky" />
        <span className="route-loading-block route-loading-block--line" />
      </section>

      <section className="love-days-page__timeline">
        <div className="love-days-page__timeline-head">
          <span className="route-loading-block route-loading-block--line route-loading-block--short" />
          <span className="route-loading-block route-loading-block--line" />
        </div>

        <div className="love-days-page__timeline-cards">
          {Array.from({ length: 4 }, (_, index) => (
            <article className="love-days-milestone-card" key={index}>
              <div className="love-days-milestone-card__frame">
                <span className="route-loading-block route-loading-block--milestone" />
                <div className="love-days-milestone-card__caption">
                  <span className="route-loading-block route-loading-block--line route-loading-block--short" />
                  <span className="route-loading-block route-loading-block--line" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="love-days-page__footer">
        <div className="love-days-page__cover-panel">
          <span className="route-loading-block route-loading-block--cover" />
          <div className="love-days-cover-form">
            <span className="route-loading-block route-loading-block--line route-loading-block--short" />
            <span className="route-loading-block route-loading-block--line" />
            <span className="route-loading-block route-loading-block--button" />
          </div>
        </div>

        <aside className="love-days-page__note">
          <span className="route-loading-block route-loading-block--line" />
          <span className="route-loading-block route-loading-block--line" />
          <span className="route-loading-block route-loading-block--line route-loading-block--short" />
        </aside>
      </section>
    </main>
  );
}
