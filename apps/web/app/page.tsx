import Link from "next/link";
import { CalendarPreview } from "@/components/calendar-preview";
import { EmptyWallBoard } from "@/components/empty-wall-board";
import { LoadingMotif } from "@/components/loading-motif";
import { LoveDaysPreview } from "@/components/love-days-preview";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <div className="page-shell">
      <SiteHeader activeSection="wall" />
      <main className="home-shell">
        <section className="home-hero">
          <div className="home-copy">
            <p className="section-eyebrow">Editorial nostalgia system</p>
            <h1 className="home-title">A digital keepsake box for two.</h1>
            <p className="section-copy">
              The web app now follows the UI pack&apos;s warmer direction: translucent glass, tactile
              paper, soft polaroid frames, yellow notes, and a scrapbook composition instead of a
              generic dashboard shell.
            </p>
            <div className="home-actions">
              <Link className="primary-cta" href="/app">
                Open the protected wall shell
              </Link>
              <p className="home-meta">
                Desktop web is the visual source of truth for Loading, Wall, Calendar, and Love Days.
              </p>
            </div>
          </div>

          <LoadingMotif />
        </section>

        <section className="home-editorial-grid">
          <article className="paper-panel paper-panel--wall">
            <div className="preview-head">
              <div>
                <p className="section-eyebrow">Memory Wall</p>
                <h2 className="preview-title">Scrapbook composition first</h2>
              </div>
            </div>
            <EmptyWallBoard variant="preview" />
          </article>

          <div className="home-editorial-stack">
            <CalendarPreview />
            <LoveDaysPreview />
          </div>
        </section>
      </main>
    </div>
  );
}
