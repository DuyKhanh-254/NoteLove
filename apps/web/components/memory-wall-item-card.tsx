"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import { memo, useEffect, useState, useTransition } from "react";
import { updatePhotoDateTextAction } from "@/app/app/actions";
import type { WallRenderableItem } from "@/lib/wall";
import { CameraIcon, DiaryIcon, LetterIcon, PencilIcon, PushPinIcon } from "./icons";

type MemoryWallItemCardProps = {
  boardHeightPx: number;
  isDragging: boolean;
  item: WallRenderableItem;
  onEditNote: (wallItemId: string) => void;
  onMutationSettled?: () => void;
  onMutationStart?: () => void;
  onPhotoDateTextSaved: (wallItemId: string, nextDateText: string) => void;
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>, itemId: string) => void;
};

function buildCardClassName(item: WallRenderableItem): string {
  if (item.itemType === "photo") {
    return "memory-wall-item__card memory-wall-item__card--photo";
  }

  if (item.itemType === "sticky") {
    return "memory-wall-item__card memory-wall-item__card--sticky";
  }

  if (item.itemType === "letter") {
    return "memory-wall-item__card memory-wall-item__card--letter";
  }

  return "memory-wall-item__card memory-wall-item__card--diary";
}

function buildItemAriaLabel(item: WallRenderableItem): string {
  if (item.itemType === "photo") {
    return item.content.altText ?? item.content.dateText ?? "Shared photo memory";
  }

  if (item.content.title) {
    return `${item.itemType} note: ${item.content.title}`;
  }

  return `${item.itemType} note`;
}

export const MemoryWallItemCard = memo(function MemoryWallItemCard({
  boardHeightPx,
  isDragging,
  item,
  onEditNote,
  onMutationSettled,
  onMutationStart,
  onPhotoDateTextSaved,
  onPointerDown
}: MemoryWallItemCardProps) {
  const [dateText, setDateText] = useState(item.itemType === "photo" ? item.content.dateText ?? "" : "");
  const [isSavingDateText, startDateTextTransition] = useTransition();

  useEffect(() => {
    if (item.itemType === "photo") {
      setDateText(item.content.dateText ?? "");
    }
  }, [item]);

  const wrapperStyle = {
    left: `${item.layout.position.x * 100}%`,
    minHeight: `${Math.max(190, item.layout.size.height * boardHeightPx)}px`,
    top: `${item.layout.position.y * 100}%`,
    transform: `rotate(${item.layout.rotationDeg}deg)`,
    width: `${item.layout.size.width * 100}%`,
    zIndex: item.zIndex
  };

  const handleDateBlur = () => {
    if (item.itemType !== "photo") {
      return;
    }

    const trimmed = dateText.trim();
    const currentValue = item.content.dateText ?? "";

    if (trimmed === currentValue) {
      return;
    }

    startDateTextTransition(async () => {
      onMutationStart?.();

      try {
        const result = await updatePhotoDateTextAction({
          dateText: trimmed,
          wallItemId: item.id
        });

        if (result.status === "success") {
          onPhotoDateTextSaved(item.id, trimmed);
          return;
        }

        setDateText(currentValue);
      } finally {
        onMutationSettled?.();
      }
    });
  };

  return (
    <div
      aria-label={buildItemAriaLabel(item)}
      role="group"
      aria-roledescription="memory item"
      className={`memory-wall-item ${isDragging ? "memory-wall-item--dragging" : ""}`}
      data-testid={`wall-item-${item.id}`}
      data-wall-item-type={item.itemType}
      onDoubleClick={() => {
        if (item.itemType !== "photo") {
          onEditNote(item.id);
        }
      }}
      onPointerDown={(event) => onPointerDown(event, item.id)}
      style={wrapperStyle}
    >
      <span aria-hidden="true" className="memory-wall-item__peg" />
      <article className={buildCardClassName(item)}>
        {item.itemType === "photo" ? (
          <div className="memory-polaroid">
            <div className="memory-polaroid__frame">
              <div className="memory-polaroid__image">
                {item.content.imageUrl ? (
                  <img
                    alt={item.content.altText ?? "Shared memory photo"}
                    className="memory-polaroid__img"
                    draggable={false}
                    src={item.content.imageUrl}
                  />
                ) : (
                  <div className="memory-polaroid__placeholder">
                    <CameraIcon />
                    <span>Photo memory</span>
                  </div>
                )}
              </div>
              <div className="memory-polaroid__caption">
                <input
                  className="memory-polaroid__date-input"
                  disabled={isSavingDateText}
                  onBlur={handleDateBlur}
                  onChange={(event) => setDateText(event.target.value)}
                  placeholder="Add a date"
                  value={dateText}
                />
              </div>
            </div>
          </div>
        ) : item.itemType === "sticky" ? (
          <div className="memory-sticky-note">
            <button
              aria-label="Edit sticky note"
              className="memory-wall-item__edit-button"
              onClick={() => onEditNote(item.id)}
              type="button"
            >
              <PencilIcon />
            </button>
            {item.content.title ? <h3 className="memory-sticky-note__title">{item.content.title}</h3> : null}
            <p className="memory-sticky-note__body">{item.content.body}</p>
            <div className="memory-sticky-note__pin">
              <PushPinIcon />
            </div>
          </div>
        ) : (
          <div className={`memory-paper-note memory-paper-note--${item.itemType}`}>
            <button
              aria-label={`Edit ${item.itemType} note`}
              className="memory-wall-item__edit-button"
              onClick={() => onEditNote(item.id)}
              type="button"
            >
              <PencilIcon />
            </button>
            <div className="memory-paper-note__header">
              {item.itemType === "letter" ? <LetterIcon /> : <DiaryIcon />}
              <span>{item.itemType === "letter" ? "Letter" : "Diary page"}</span>
            </div>
            <div className="memory-paper-note__content">
              {item.content.title ? <h3 className="memory-paper-note__title">{item.content.title}</h3> : null}
              <p className="memory-paper-note__body">{item.content.body}</p>
            </div>
          </div>
        )}
      </article>
    </div>
  );
});

MemoryWallItemCard.displayName = "MemoryWallItemCard";
