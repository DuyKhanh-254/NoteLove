"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ScrapbookStickyNote } from "./scrapbook-primitives";

type RouteErrorPanelProps = {
  actionHref?: string;
  actionLabel?: string;
  children?: ReactNode;
  noteBody: string;
  noteCaption: string;
  onRetry: () => void;
  retryLabel?: string;
  title: string;
};

export function RouteErrorPanel({
  actionHref = "/app",
  actionLabel = "Back to wall",
  children,
  noteBody,
  noteCaption,
  onRetry,
  retryLabel = "Try again",
  title
}: RouteErrorPanelProps) {
  return (
    <main className="route-state-shell">
      <section className="route-state-panel">
        <div className="route-state-panel__copy">
          <p className="section-eyebrow">Something slipped out of place</p>
          <h1 className="section-title">{title}</h1>
          {children}
          <div className="route-state-panel__actions">
            <button className="primary-cta" onClick={onRetry} type="button">
              {retryLabel}
            </button>
            <Link className="secondary-cta" href={actionHref}>
              {actionLabel}
            </Link>
          </div>
        </div>

        <div className="route-state-panel__note">
          <ScrapbookStickyNote body={noteBody} caption={noteCaption} />
        </div>
      </section>
    </main>
  );
}
