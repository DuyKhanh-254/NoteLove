"use client";

import type { FormEvent } from "react";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { updateWallNoteAction } from "@/app/app/actions";
import type { WallRenderableItem } from "@/lib/wall";
import { CloseIcon, DiaryIcon, LetterIcon, NoteIcon } from "./icons";

type EditableNoteItem = Extract<WallRenderableItem, { itemType: "sticky" | "letter" | "diary" }>;

type MemoryWallNoteEditorProps = {
  item: EditableNoteItem | null;
  onClose: () => void;
  onMutationSettled?: () => void;
  onMutationStart?: () => void;
  onSaved: (wallItemId: string, nextTitle: string | undefined, nextBody: string) => void;
};

function getEditorCopy(itemType: EditableNoteItem["itemType"]) {
  if (itemType === "sticky") {
    return {
      accentClassName: "memory-wall-note-editor--sticky",
      description: "A small handwritten thought pinned to the wall.",
      icon: NoteIcon,
      titleLabel: "Little heading",
      titlePlaceholder: "Optional tiny heading"
    };
  }

  if (itemType === "letter") {
    return {
      accentClassName: "memory-wall-note-editor--letter",
      description: "A softer, longer note that reads like a folded letter.",
      icon: LetterIcon,
      titleLabel: "Letter title",
      titlePlaceholder: "What is this letter about?"
    };
  }

  return {
    accentClassName: "memory-wall-note-editor--diary",
    description: "A diary page with room for longer thoughts and little details.",
    icon: DiaryIcon,
    titleLabel: "Page title",
    titlePlaceholder: "Give this page a title"
  };
}

export function MemoryWallNoteEditor({
  item,
  onClose,
  onMutationSettled,
  onMutationStart,
  onSaved
}: MemoryWallNoteEditorProps) {
  const mutationStartedRef = useRef(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setDraftTitle(item?.content.title ?? "");
    setDraftBody(item?.content.body ?? "");
    setMessage(null);
  }, [item]);

  useEffect(() => {
    return () => {
      if (mutationStartedRef.current) {
        mutationStartedRef.current = false;
        onMutationSettled?.();
      }
    };
  }, [onMutationSettled]);

  const editorCopy = useMemo(
    () => (item ? getEditorCopy(item.itemType) : null),
    [item]
  );

  if (!item || !editorCopy) {
    return null;
  }

  const EditorIcon = editorCopy.icon;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextBody = draftBody.trim();

    if (!nextBody) {
      setMessage("Write something before saving the note.");
      return;
    }

    const nextTitle = draftTitle.trim() || undefined;

    mutationStartedRef.current = true;
    onMutationStart?.();

    startTransition(async () => {
      try {
        const result = await updateWallNoteAction({
          body: nextBody,
          title: nextTitle,
          wallItemId: item.id
        });

        if (result.status === "success") {
          onSaved(item.id, result.note.title, result.note.body);
          onClose();
          return;
        }

        setMessage(result.message);
      } finally {
        if (mutationStartedRef.current) {
          mutationStartedRef.current = false;
          onMutationSettled?.();
        }
      }
    });
  };

  return (
    <div className="memory-wall-compose-backdrop" role="presentation" onClick={onClose}>
      <section
        className={`memory-wall-note-editor ${editorCopy.accentClassName}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="memory-wall-note-editor__head">
          <div>
            <p className="section-eyebrow">Edit {item.itemType}</p>
            <h2 className="preview-title">Keep the note looking handwritten, but make the words right.</h2>
            <p className="memory-wall-note-editor__description">{editorCopy.description}</p>
          </div>
          <button
            aria-label="Close note editor"
            className="memory-wall-compose-panel__close"
            onClick={onClose}
            type="button"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="memory-wall-note-editor__preview">
          <span className="memory-wall-note-editor__preview-icon">
            <EditorIcon />
          </span>
          <span className="memory-wall-note-editor__preview-label">
            {item.itemType === "sticky" ? "Sticky note" : item.itemType === "letter" ? "Letter" : "Diary page"}
          </span>
        </div>

        <form className="memory-wall-form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">{editorCopy.titleLabel}</span>
            <input
              className="field__input"
              maxLength={120}
              onChange={(event) => setDraftTitle(event.target.value)}
              placeholder={editorCopy.titlePlaceholder}
              value={draftTitle}
            />
          </label>

          <label className="field">
            <span className="field__label">Note body</span>
            <textarea
              className="field__input field__input--textarea field__input--note-editor"
              maxLength={4000}
              onChange={(event) => setDraftBody(event.target.value)}
              placeholder="Write the memory, thought, or plan you want to keep close."
              rows={item.itemType === "sticky" ? 8 : 11}
              value={draftBody}
            />
          </label>

          {message ? <p className="form-message form-message--error">{message}</p> : null}

          <div className="memory-wall-note-editor__actions">
            <button className="secondary-cta secondary-cta--wide" onClick={onClose} type="button">
              Cancel
            </button>
            <button className="primary-cta primary-cta--wide" disabled={isPending} type="submit">
              {isPending ? "Saving..." : "Save note"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
