import type { CSSProperties } from "react";
import { LockIcon } from "./icons";

type ScrapbookPolaroidProps = {
  title: string;
  subtitle: string;
  placeholderLabel: string;
  className?: string;
  style?: CSSProperties;
  muted?: boolean;
  locked?: boolean;
};

type ScrapbookStickyNoteProps = {
  title?: string;
  body: string;
  caption?: string;
  className?: string;
  style?: CSSProperties;
};

export function ScrapbookPolaroid({
  title,
  subtitle,
  placeholderLabel,
  className,
  style,
  muted = false,
  locked = false
}: ScrapbookPolaroidProps) {
  return (
    <article
      className={`scrapbook-polaroid ${muted ? "scrapbook-polaroid--muted" : ""} ${
        className ?? ""
      }`}
      style={style}
    >
      <div className="scrapbook-polaroid__frame">
        <div className="scrapbook-polaroid__image">
          {locked ? <LockIcon className="scrapbook-polaroid__lock" /> : null}
          <span className="scrapbook-polaroid__placeholder">{placeholderLabel}</span>
        </div>
        <div className="scrapbook-polaroid__caption">
          <p className="scrapbook-polaroid__title">{title}</p>
          <p className="scrapbook-polaroid__subtitle">{subtitle}</p>
        </div>
      </div>
    </article>
  );
}

export function ScrapbookStickyNote({
  title,
  body,
  caption,
  className,
  style
}: ScrapbookStickyNoteProps) {
  return (
    <aside className={`scrapbook-sticky ${className ?? ""}`} style={style}>
      {title ? <p className="scrapbook-sticky__title">{title}</p> : null}
      <p className="scrapbook-sticky__body">{body}</p>
      {caption ? <p className="scrapbook-sticky__caption">{caption}</p> : null}
    </aside>
  );
}

