"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createCalendarEventAction } from "@/app/app/actions";
import { CalendarIcon, CloseIcon } from "./icons";
import { SubmitButton } from "./submit-button";

type CalendarEventComposerProps = {
  defaultDate: string;
  onMutationSettled?: () => void;
  onMutationStart?: () => void;
};

const initialState = {
  status: "idle" as const,
  message: null as string | null
};

export function CalendarEventComposer({
  defaultDate,
  onMutationSettled,
  onMutationStart
}: CalendarEventComposerProps) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const mutationStartedRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction] = useActionState(createCalendarEventAction, initialState);

  useEffect(() => {
    if (state.status !== "success") {
      return;
    }

    formRef.current?.reset();
    setIsOpen(false);
  }, [state.status]);

  useEffect(() => {
    if (!mutationStartedRef.current || state.status === "idle") {
      return;
    }

    mutationStartedRef.current = false;
    onMutationSettled?.();
  }, [onMutationSettled, state.status]);

  useEffect(() => {
    return () => {
      if (mutationStartedRef.current) {
        mutationStartedRef.current = false;
        onMutationSettled?.();
      }
    };
  }, [onMutationSettled]);

  return (
    <>
      <button
        className="calendar-reminders__compose-button"
        onClick={() => setIsOpen(true)}
        type="button"
      >
        <CalendarIcon />
        <span>Pin a date</span>
      </button>

      {isOpen ? (
        <div
          className="calendar-compose"
          onClick={() => setIsOpen(false)}
          role="presentation"
        >
          <div
            aria-labelledby="calendar-compose-title"
            aria-modal="true"
            className="calendar-compose__dialog"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="calendar-compose__header">
              <div>
                <p className="section-eyebrow">Custom event</p>
                <h2 className="calendar-compose__title" id="calendar-compose-title">
                  Add a date worth remembering
                </h2>
              </div>

              <button
                aria-label="Close event composer"
                className="calendar-compose__close"
                onClick={() => setIsOpen(false)}
                type="button"
              >
                <CloseIcon />
              </button>
            </div>

            <form
              action={formAction}
              className="calendar-compose__form"
              onSubmit={() => {
                if (mutationStartedRef.current) {
                  return;
                }

                mutationStartedRef.current = true;
                onMutationStart?.();
              }}
              ref={formRef}
            >
              <label className="field">
                <span className="field__label">Title</span>
                <input className="field__input" maxLength={140} name="title" placeholder="Dinner by the river" required />
              </label>

              <label className="field">
                <span className="field__label">Date</span>
                <input className="field__input" defaultValue={defaultDate} name="eventDate" required type="date" />
              </label>

              <label className="field">
                <span className="field__label">Note</span>
                <textarea
                  className="field__input field__input--textarea"
                  maxLength={240}
                  name="description"
                  placeholder="A warm reminder for both of you."
                  rows={4}
                />
              </label>

              {state.status !== "idle" && state.message ? (
                <p
                  className={`form-message ${
                    state.status === "error" ? "form-message--error" : "form-message--success"
                  }`}
                >
                  {state.message}
                </p>
              ) : null}

              <div className="calendar-compose__actions">
                <button
                  className="calendar-compose__secondary"
                  onClick={() => setIsOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
                <SubmitButton
                  className="calendar-compose__submit"
                  idleLabel="Save date"
                  pendingLabel="Saving..."
                />
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
