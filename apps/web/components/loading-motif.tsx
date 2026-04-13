import { ScrapbookStickyNote } from "./scrapbook-primitives";

export function LoadingMotif() {
  return (
    <section className="loading-motif" aria-label="Loading motif preview">
      <div className="loading-motif__topline">
        <p className="section-eyebrow">Loading motif</p>
        <p className="loading-motif__meta">Spinning vinyl + user cover slot</p>
      </div>

      <div className="loading-motif__stage">
        <div className="loading-motif__record-scene">
          <div className="loading-motif__record">
            <div className="loading-motif__record-grooves" />
            <div className="loading-motif__record-label" />
            <div className="loading-motif__record-core" />
          </div>
          <div className="loading-motif__tone-arm" />
        </div>

        <div className="loading-motif__cover">
          <div className="loading-motif__cover-art">
            <span>Your cover image</span>
          </div>
          <p className="loading-motif__cover-copy">User-uploaded sleeve art lives beside the vinyl.</p>
        </div>
      </div>

      <div className="loading-motif__progress" aria-hidden="true">
        <span className="loading-motif__progress-track" />
        <span className="loading-motif__progress-bar" />
      </div>

      <div className="loading-motif__note">
        <ScrapbookStickyNote
          body="Let the room open with a record, a sleeve, and a little anticipation."
        />
      </div>
    </section>
  );
}

