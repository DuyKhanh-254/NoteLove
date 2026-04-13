"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createWallNoteAction, createWallPhotoAction } from "@/app/app/actions";
import { CloseIcon, DiaryIcon, LetterIcon, NoteIcon } from "./icons";
import { SubmitButton } from "./submit-button";

type MemoryWallComposerMode = "note" | "photo" | null;

type MutationState = {
  status: "idle" | "success" | "error";
  message: string | null;
};

type MemoryWallComposePanelProps = {
  activeComposer: MemoryWallComposerMode;
  onClose: () => void;
  onMutationSettled?: () => void;
  onMutationStart?: () => void;
};

const initialMutationState: MutationState = {
  status: "idle",
  message: null
};

const noteTypeOptions = [
  { icon: NoteIcon, label: "Sticky", value: "sticky" },
  { icon: LetterIcon, label: "Letter", value: "letter" },
  { icon: DiaryIcon, label: "Diary", value: "diary" }
] as const;

export function MemoryWallComposePanel({
  activeComposer,
  onClose,
  onMutationSettled,
  onMutationStart
}: MemoryWallComposePanelProps) {
  const router = useRouter();
  const noteSubmissionRef = useRef(false);
  const photoSubmissionRef = useRef(false);
  const [noteState, noteAction] = useActionState(createWallNoteAction, initialMutationState);
  const [photoState, photoAction] = useActionState(createWallPhotoAction, initialMutationState);

  useEffect(() => {
    if (noteState.status === "success" || photoState.status === "success") {
      router.refresh();
      onClose();
    }
  }, [noteState.status, onClose, photoState.status, router]);

  useEffect(() => {
    if (!noteSubmissionRef.current || noteState.status === "idle") {
      return;
    }

    noteSubmissionRef.current = false;
    onMutationSettled?.();
  }, [noteState.status, onMutationSettled]);

  useEffect(() => {
    if (!photoSubmissionRef.current || photoState.status === "idle") {
      return;
    }

    photoSubmissionRef.current = false;
    onMutationSettled?.();
  }, [onMutationSettled, photoState.status]);

  useEffect(() => {
    return () => {
      if (noteSubmissionRef.current || photoSubmissionRef.current) {
        noteSubmissionRef.current = false;
        photoSubmissionRef.current = false;
        onMutationSettled?.();
      }
    };
  }, [onMutationSettled]);

  if (!activeComposer) {
    return null;
  }

  const isPhoto = activeComposer === "photo";
  const visibleState = isPhoto ? photoState : noteState;

  return (
    <div className="memory-wall-compose-backdrop" role="presentation" onClick={onClose}>
      <section
        className="memory-wall-compose-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="memory-wall-compose-panel__head">
          <div>
            <p className="section-eyebrow">{isPhoto ? "Instant-print photo" : "New note"}</p>
            <h2 className="preview-title">
              {isPhoto ? "Pin a fresh memory to the wall." : "Write something worth keeping."}
            </h2>
          </div>
          <button
            aria-label="Close composer"
            className="memory-wall-compose-panel__close"
            onClick={onClose}
            type="button"
          >
            <CloseIcon />
          </button>
        </div>

        {isPhoto ? (
          <form
            action={photoAction}
            className="memory-wall-form"
            data-testid="memory-wall-photo-form"
            onSubmit={() => {
              if (photoSubmissionRef.current) {
                return;
              }

              photoSubmissionRef.current = true;
              onMutationStart?.();
            }}
          >
            <label className="field memory-wall-form__file-field">
              <span className="field__label">Photo file</span>
              <input accept="image/*" className="field__input field__input--file" name="photo" type="file" />
            </label>

            <label className="field">
              <span className="field__label">Alt text</span>
              <input className="field__input" name="altText" placeholder="A short memory description" />
            </label>

            <label className="field">
              <span className="field__label">Date text</span>
              <input className="field__input" name="dateText" placeholder="Oct 12, 2023" />
            </label>

            {visibleState.message ? (
              <p
                className={`form-message form-message--${
                  visibleState.status === "success" ? "success" : "error"
                }`}
              >
                {visibleState.message}
              </p>
            ) : null}

            <SubmitButton
              className="primary-cta primary-cta--wide"
              dataTestId="memory-wall-photo-submit"
              idleLabel="Add new picture"
              pendingLabel="Uploading..."
            />
          </form>
        ) : (
          <form
            action={noteAction}
            className="memory-wall-form"
            data-testid="memory-wall-note-form"
            onSubmit={() => {
              if (noteSubmissionRef.current) {
                return;
              }

              noteSubmissionRef.current = true;
              onMutationStart?.();
            }}
          >
            <fieldset className="memory-wall-form__note-types">
              <legend className="field__label">Note style</legend>
              <div className="memory-wall-form__note-type-grid">
                {noteTypeOptions.map((option, index) => (
                  <label className="memory-wall-form__note-type" key={option.value}>
                    <input defaultChecked={index === 0} name="noteType" type="radio" value={option.value} />
                    <span>
                      <option.icon />
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="field">
              <span className="field__label">Title</span>
              <input className="field__input" name="title" placeholder="Optional title" />
            </label>

            <label className="field">
              <span className="field__label">Body</span>
              <textarea
                className="field__input field__input--textarea"
                name="body"
                placeholder="Write the memory, thought, or plan you want to keep close."
                rows={7}
              />
            </label>

            {visibleState.message ? (
              <p
                className={`form-message form-message--${
                  visibleState.status === "success" ? "success" : "error"
                }`}
              >
                {visibleState.message}
              </p>
            ) : null}

            <SubmitButton
              className="secondary-cta secondary-cta--wide"
              dataTestId="memory-wall-note-submit"
              idleLabel="Add new note"
              pendingLabel="Pinning..."
            />
          </form>
        )}
      </section>
    </div>
  );
}
