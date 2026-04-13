"use client";

import {
  buildNormalizedStringPath,
  desktopBoardConfig,
  getNearestStringId,
  moveNormalizedPositionByPixels
} from "@ka/core";
import { formatInviteCodeForDisplay } from "@ka/data";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useRealtimeSync } from "@/hooks/use-realtime-sync";
import { updateWallItemLayoutAction } from "@/app/app/actions";
import type { WallRenderableItem } from "@/lib/wall";
import { CameraIcon, NoteIcon } from "./icons";
import { MemoryWallComposePanel } from "./memory-wall-compose-panel";
import { MemoryWallItemCard } from "./memory-wall-item-card";
import { MemoryWallNoteEditor } from "./memory-wall-note-editor";
import { ScrapbookStickyNote } from "./scrapbook-primitives";
import { SyncStatusBadge } from "./sync-status-badge";

type MemoryWallBoardProps = {
  coupleId: string;
  coupleTitle: string;
  initialItems: WallRenderableItem[];
  inviteCode: string;
  membersCount: number;
};

type ComposerMode = "note" | "photo" | null;
type EditableNoteItem = Extract<WallRenderableItem, { itemType: "sticky" | "letter" | "diary" }>;

type DragState = {
  itemId: string;
  lastClientX: number;
  lastClientY: number;
  pointerId: number;
  version: number;
};

type BoardSurfaceSize = {
  height: number;
  width: number;
};

const boardViewport = {
  height: desktopBoardConfig.height,
  width: desktopBoardConfig.width
};

const interactiveSelector = "button, input, textarea, select, a, label";

function isEditableNoteItem(item: WallRenderableItem): item is EditableNoteItem {
  return item.itemType !== "photo";
}

function buildEmptyStateMessage(inviteCode: string, membersCount: number): { body: string; caption: string } {
  if (membersCount < 2) {
    return {
      body: `Your wall is ready. Invite your partner with ${formatInviteCodeForDisplay(
        inviteCode
      )} and start pinning memories together.`,
      caption: "Shared couple invite"
    };
  }

  return {
    body: "Start by pinning your first note or instant-print photo. The wall stays warm and sparse until your memories give it weight.",
    caption: "The wall is waiting"
  };
}

export function MemoryWallBoard({
  coupleId,
  coupleTitle,
  initialItems,
  inviteCode,
  membersCount
}: MemoryWallBoardProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef(initialItems);
  const router = useRouter();
  const [composerMode, setComposerMode] = useState<ComposerMode>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [items, setItems] = useState(initialItems);
  const [surfaceSize, setSurfaceSize] = useState<BoardSurfaceSize>(boardViewport);
  const [, startLayoutTransition] = useTransition();

  const stringPaths = useMemo(
    () =>
      desktopBoardConfig.strings.map((stringConfig) => ({
        id: stringConfig.id,
        path: buildNormalizedStringPath(stringConfig, boardViewport)
      })),
    []
  );
  const wallSubscriptions = useMemo(
    () => [
      {
        filter: `couple_id=eq.${coupleId}`,
        table: "wall_items"
      },
      {
        table: "note_items"
      },
      {
        table: "photo_items"
      }
    ] as const,
    [coupleId]
  );
  const { beginLocalMutation, endLocalMutation, state: realtimeState } = useRealtimeSync({
    channelName: `memory-wall:${coupleId}`,
    deferWhile: dragState !== null || composerMode !== null || editingNoteId !== null,
    subscriptions: wallSubscriptions
  });

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    if (editingNoteId && !items.some((item) => item.id === editingNoteId && isEditableNoteItem(item))) {
      setEditingNoteId(null);
    }
  }, [editingNoteId, items]);

  useEffect(() => {
    const node = boardRef.current;

    if (!node) {
      return;
    }

    const updateSize = () => {
      const rect = node.getBoundingClientRect();
      setSurfaceSize({
        height: rect.height || boardViewport.height,
        width: rect.width || boardViewport.width
      });
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!dragState) {
      return;
    }

    document.body.style.userSelect = "none";

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerId !== dragState.pointerId) {
        return;
      }

      const delta = {
        x: event.clientX - dragState.lastClientX,
        y: event.clientY - dragState.lastClientY
      };

      setDragState((current) =>
        current
          ? {
              ...current,
              lastClientX: event.clientX,
              lastClientY: event.clientY
            }
          : null
      );

      setItems((current) =>
        current.map((item) => {
          if (item.id !== dragState.itemId) {
            return item;
          }

          const nextPosition = moveNormalizedPositionByPixels(
            item.layout.position,
            delta,
            surfaceSize,
            item.layout.size
          );

          return {
            ...item,
            layout: {
              ...item.layout,
              position: nextPosition
            },
            stringId: getNearestStringId(nextPosition)
          };
        })
      );
    };

    const finishDrag = (pointerId: number) => {
      if (pointerId !== dragState.pointerId) {
        return;
      }

      document.body.style.userSelect = "";

      const draggedItem = itemsRef.current.find((entry) => entry.id === dragState.itemId);
      setDragState(null);

      if (!draggedItem) {
        return;
      }

      beginLocalMutation();

      startLayoutTransition(async () => {
        try {
          const result = await updateWallItemLayoutAction({
            normalizedX: draggedItem.layout.position.x,
            normalizedY: draggedItem.layout.position.y,
            stringId: draggedItem.stringId,
            version: dragState.version,
            wallItemId: draggedItem.id,
            zIndex: draggedItem.zIndex
          });

          if (result.status !== "success" || !result.version) {
            router.refresh();
            return;
          }

          setItems((current) =>
            current.map((item) =>
              item.id === draggedItem.id
                ? {
                    ...item,
                    version: result.version
                  }
                : item
            )
          );
        } finally {
          endLocalMutation();
        }
      });
    };

    const handlePointerUp = (event: PointerEvent) => {
      finishDrag(event.pointerId);
    };

    const handlePointerCancel = (event: PointerEvent) => {
      finishDrag(event.pointerId);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);

    return () => {
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
    };
  }, [beginLocalMutation, dragState, endLocalMutation, router, surfaceSize]);

  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>, itemId: string) => {
    if (event.button !== 0) {
      return;
    }

    const target = event.target as HTMLElement;

    if (target.closest(interactiveSelector)) {
      return;
    }

    const activeItem = itemsRef.current.find((item) => item.id === itemId);

    if (!activeItem) {
      return;
    }

    event.preventDefault();

    const nextZIndex = itemsRef.current.reduce((maxValue, item) => Math.max(maxValue, item.zIndex), 0) + 1;

    setItems((current) =>
      current.map((item) =>
        item.id === itemId
          ? {
              ...item,
              zIndex: nextZIndex
            }
          : item
      )
    );

    setDragState({
      itemId,
      lastClientX: event.clientX,
      lastClientY: event.clientY,
      pointerId: event.pointerId,
      version: activeItem.version
    });
  }, []);

  const handlePhotoDateTextSaved = useCallback((wallItemId: string, nextDateText: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === wallItemId && item.itemType === "photo"
          ? {
              ...item,
              content: {
                ...item.content,
                dateText: nextDateText
              }
            }
          : item
      )
    );
  }, []);

  const handleNoteSaved = useCallback((wallItemId: string, nextTitle: string | undefined, nextBody: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === wallItemId && item.itemType !== "photo"
          ? {
              ...item,
              content: {
                ...item.content,
                body: nextBody,
                title: nextTitle
              }
            }
          : item
      )
    );
  }, []);

  const activeEditingNote = items.find(
    (item): item is EditableNoteItem => item.id === editingNoteId && isEditableNoteItem(item)
  );
  const emptyState = buildEmptyStateMessage(inviteCode, membersCount);

  return (
    <main className="memory-wall-page">
      <section className="memory-wall-stage" id="wall">
        <div
          aria-label="Shared memory wall"
          className="memory-wall-board"
          data-testid="memory-wall-board"
          ref={boardRef}
          role="region"
        >
          <svg
            aria-hidden="true"
            className="memory-wall-board__strings"
            preserveAspectRatio="none"
            viewBox={`0 0 ${boardViewport.width} ${boardViewport.height}`}
          >
            {stringPaths.map((entry) => (
              <path d={entry.path} key={entry.id} />
            ))}
          </svg>

          <div className="memory-wall-board__ambient" />

          {items.length === 0 ? (
            <div className="memory-wall-empty-state" data-testid="memory-wall-empty-state">
              <div aria-hidden="true" className="memory-wall-empty-state__ghost" />
              <div className="memory-wall-empty-state__note">
                <ScrapbookStickyNote
                  body={emptyState.body}
                  caption={`${coupleTitle} - ${emptyState.caption}`}
                />
              </div>
            </div>
          ) : null}

          {items.map((item) => (
            <MemoryWallItemCard
              boardHeightPx={surfaceSize.height}
              isDragging={dragState?.itemId === item.id}
              item={item}
              key={item.id}
              onEditNote={setEditingNoteId}
              onMutationSettled={endLocalMutation}
              onMutationStart={beginLocalMutation}
              onPhotoDateTextSaved={handlePhotoDateTextSaved}
              onPointerDown={handlePointerDown}
            />
          ))}

          <div className="memory-wall-actions">
            <SyncStatusBadge className="memory-wall-actions__sync" state={realtimeState} />
            <button
              data-testid="memory-wall-add-picture"
              className="memory-wall-actions__button memory-wall-actions__button--photo"
              onClick={() => setComposerMode("photo")}
              type="button"
            >
              <CameraIcon />
              <span>Add new picture</span>
            </button>
            <button
              data-testid="memory-wall-add-note"
              className="memory-wall-actions__button memory-wall-actions__button--note"
              onClick={() => setComposerMode("note")}
              type="button"
            >
              <NoteIcon />
              <span>Add new note</span>
            </button>
          </div>
        </div>
      </section>

      <MemoryWallComposePanel
        activeComposer={composerMode}
        key={composerMode ?? "closed"}
        onClose={() => setComposerMode(null)}
        onMutationSettled={endLocalMutation}
        onMutationStart={beginLocalMutation}
      />
      <MemoryWallNoteEditor
        item={activeEditingNote ?? null}
        onClose={() => setEditingNoteId(null)}
        onMutationSettled={endLocalMutation}
        onMutationStart={beginLocalMutation}
        onSaved={handleNoteSaved}
      />
    </main>
  );
}
