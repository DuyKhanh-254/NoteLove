import { buildNormalizedStringPath, desktopBoardConfig } from "@ka/core";
import { ScrapbookPolaroid, ScrapbookStickyNote } from "./scrapbook-primitives";

type EmptyWallBoardProps = {
  variant?: "preview" | "workspace";
};

const boardViewport = {
  width: desktopBoardConfig.width,
  height: desktopBoardConfig.height
};

const stringPaths = desktopBoardConfig.strings.map((stringConfig) => ({
  id: stringConfig.id,
  path: buildNormalizedStringPath(stringConfig, boardViewport)
}));

const wallObjects = [
  {
    id: "photo-top-left",
    kind: "photo",
    left: "2.5%",
    top: "8%",
    width: "18%",
    angleDeg: -2,
    title: "Your first photo",
    subtitle: "Add a date when it matters",
    placeholderLabel: "Instant print"
  },
  {
    id: "sticky-top",
    kind: "sticky",
    left: "26.5%",
    top: "8%",
    width: "20%",
    angleDeg: 1.2,
    body: "Pin your first note here. Letters, diary pages, and quick thoughts will all hang together."
  },
  {
    id: "photo-top-right",
    kind: "photo",
    left: "51%",
    top: "9.5%",
    width: "21%",
    angleDeg: -3,
    title: "Saved memory",
    subtitle: "A soft white frame waits here",
    placeholderLabel: "Polaroid frame"
  },
  {
    id: "photo-far-right",
    kind: "photo",
    left: "76.5%",
    top: "8.5%",
    width: "20%",
    angleDeg: 1.6,
    title: "Another keepsake",
    subtitle: "Date line stays editable later",
    placeholderLabel: "Photo memory"
  },
  {
    id: "sticky-lower",
    kind: "sticky",
    left: "26%",
    top: "57%",
    width: "21%",
    angleDeg: -1.2,
    body: "Empty states should still feel loved, layered, and ready for future memories."
  },
  {
    id: "photo-lower",
    kind: "photo",
    left: "53%",
    top: "56%",
    width: "22%",
    angleDeg: 3,
    title: "Future milestone",
    subtitle: "A keepsake will land here",
    placeholderLabel: "Pinned photo"
  }
] as const;

export function EmptyWallBoard({ variant = "workspace" }: EmptyWallBoardProps) {
  return (
    <section
      aria-label="Empty shared memory wall"
      className={`empty-wall empty-wall--${variant}`}
      id={variant === "workspace" ? "wall" : undefined}
    >
      <svg
        aria-hidden="true"
        className="empty-wall__strings"
        preserveAspectRatio="none"
        viewBox={`0 0 ${boardViewport.width} ${boardViewport.height}`}
      >
        {stringPaths.map((entry) => (
          <path d={entry.path} key={entry.id} />
        ))}
      </svg>

      <div className="empty-wall__glow" />

      {wallObjects.map((item) => (
        <div
          className={`empty-wall__object empty-wall__object--${item.kind}`}
          key={item.id}
          style={{
            left: item.left,
            top: item.top,
            width: item.width,
            transform: `rotate(${item.angleDeg}deg)`
          }}
        >
          <span className="empty-wall__peg" aria-hidden="true" />
          {item.kind === "photo" ? (
            <ScrapbookPolaroid
              placeholderLabel={item.placeholderLabel}
              subtitle={item.subtitle}
              title={item.title}
            />
          ) : (
            <ScrapbookStickyNote body={item.body} />
          )}
        </div>
      ))}

      <div className="empty-wall__legend">
        <p className="empty-wall__legend-title">A keepsake wall, not a dashboard.</p>
        <p className="empty-wall__legend-copy">
          The empty state already carries polaroids, sticky notes, and sagging strings so future
          features can inherit the right emotional tone.
        </p>
      </div>
    </section>
  );
}
