import type { LoveDaysPageData } from "@/lib/love-days";
import { HeartIcon } from "./icons";
import { LoveDaysCoverForm } from "./love-days-cover-form";
import { LoveDaysTimeline } from "./love-days-timeline";

type LoveDaysPageShellProps = {
  coupleId: string;
  data: LoveDaysPageData;
};

export function LoveDaysPageShell({ coupleId, data }: LoveDaysPageShellProps) {
  return (
    <main className="love-days-page" data-testid="love-days-page">
      <section className="love-days-page__hero">
        <div className="love-days-page__heart" aria-hidden="true">
          <HeartIcon />
        </div>

        <p className="love-days-page__intro">{data.hero.intro}</p>

        <div className="love-days-page__count-wrap">
          <h1 className="love-days-page__count">{data.hero.currentDay}</h1>
          <div className="love-days-page__count-note">{data.hero.accentLabel}</div>
        </div>

        <p className="love-days-page__since">{data.hero.sinceLabel}</p>
      </section>

      <LoveDaysTimeline timeline={data.timeline} />

      <section className="love-days-page__footer">
        <div className="love-days-page__cover-panel">
          {data.cover.imageUrl ? (
            <div className="love-days-page__cover-preview">
              <img alt="Current loading cover." src={data.cover.imageUrl} />
            </div>
          ) : null}
          <LoveDaysCoverForm coupleId={coupleId} hasConfiguredCover={data.cover.configured} />
        </div>

        <aside className="love-days-page__note">
          <p className="love-days-page__note-body">{data.note.body}</p>
          <div className="love-days-page__note-meta">{data.note.caption}</div>
        </aside>
      </section>
    </main>
  );
}
