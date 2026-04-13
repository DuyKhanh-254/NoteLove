"use client";

import { useActionState, useCallback, useEffect, useMemo, useRef } from "react";
import { updateLoadingCoverAction } from "@/app/app/actions";
import { useRealtimeSync } from "@/hooks/use-realtime-sync";
import { CameraIcon } from "./icons";
import { SubmitButton } from "./submit-button";
import { SyncStatusBadge } from "./sync-status-badge";

type LoveDaysCoverFormProps = {
  coupleId: string;
  hasConfiguredCover: boolean;
};

const initialState = {
  status: "idle" as const,
  message: null as string | null
};

export function LoveDaysCoverForm({
  coupleId,
  hasConfiguredCover
}: LoveDaysCoverFormProps) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const mutationStartedRef = useRef(false);
  const [state, formAction] = useActionState(updateLoadingCoverAction, initialState);
  const subscriptions = useMemo(
    () => [
      {
        filter: `couple_id=eq.${coupleId}`,
        table: "relationship_settings"
      },
      {
        filter: `couple_id=eq.${coupleId}`,
        table: "wall_items"
      },
      {
        table: "photo_items"
      }
    ] as const,
    [coupleId]
  );
  const { beginLocalMutation, endLocalMutation, state: syncState } = useRealtimeSync({
    channelName: `love-days:${coupleId}`,
    subscriptions
  });

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state.status]);

  useEffect(() => {
    if (!mutationStartedRef.current || state.status === "idle") {
      return;
    }

    mutationStartedRef.current = false;
    endLocalMutation();
  }, [endLocalMutation, state.status]);

  useEffect(() => {
    return () => {
      if (mutationStartedRef.current) {
        mutationStartedRef.current = false;
        endLocalMutation();
      }
    };
  }, [endLocalMutation]);

  const handleSubmit = useCallback(() => {
    if (mutationStartedRef.current) {
      return;
    }

    mutationStartedRef.current = true;
    beginLocalMutation();
  }, [beginLocalMutation]);

  return (
    <form action={formAction} className="love-days-cover-form" onSubmit={handleSubmit} ref={formRef}>
      <div className="love-days-cover-form__head">
        <div className="love-days-cover-form__heading">
          <span className="love-days-cover-form__icon">
            <CameraIcon />
          </span>
          <div>
            <p className="love-days-cover-form__title">Loading cover</p>
            <p className="love-days-cover-form__meta">
              {hasConfiguredCover ? "Change the record sleeve art." : "Upload the record sleeve art."}
            </p>
          </div>
        </div>
        <SyncStatusBadge className="love-days-cover-form__sync" state={syncState} />
      </div>

      <label className="field">
        <span className="field__label">Cover image</span>
        <input
          accept="image/*"
          className="field__input field__input--file"
          name="coverImage"
          required
          type="file"
        />
      </label>

      {state.status !== "idle" && state.message ? (
        <p className={`form-message ${state.status === "error" ? "form-message--error" : "form-message--success"}`}>
          {state.message}
        </p>
      ) : null}

      <SubmitButton
        className="love-days-cover-form__submit"
        idleLabel={hasConfiguredCover ? "Update cover" : "Save cover"}
        pendingLabel="Saving..."
      />
    </form>
  );
}
