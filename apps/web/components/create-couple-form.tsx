"use client";

import { useActionState } from "react";
import { createCoupleSpaceAction } from "@/app/app/actions";
import { SubmitButton } from "./submit-button";

type CreateCoupleFormProps = {
  defaultDisplayName?: string | undefined;
};

type OnboardingActionState = {
  status: "idle" | "error";
  message: string | null;
};

const initialOnboardingActionState: OnboardingActionState = {
  status: "idle",
  message: null
};

export function CreateCoupleForm({ defaultDisplayName = "" }: CreateCoupleFormProps) {
  const [state, formAction] = useActionState(createCoupleSpaceAction, initialOnboardingActionState);

  return (
    <form action={formAction} className="onboarding-card" data-testid="create-couple-form">
      <p className="section-eyebrow">Create couple space</p>
      <h2 className="preview-title">Start your wall together.</h2>
      <p className="section-copy">
        This creates the shared couple space, stores your relationship start date, and generates an
        invite code for your partner.
      </p>

      <div className="form-grid">
        <label className="field">
          <span className="field__label">Your display name</span>
          <input className="field__input" defaultValue={defaultDisplayName} name="displayName" />
        </label>

        <label className="field">
          <span className="field__label">Couple space name</span>
          <input className="field__input" name="coupleTitle" placeholder="K&A Memory Wall" />
        </label>

        <label className="field">
          <span className="field__label">Relationship start date</span>
          <input className="field__input" name="relationshipStartDate" type="date" />
        </label>

        <label className="field">
          <span className="field__label">Your birthday (optional)</span>
          <input className="field__input" name="birthDate" type="date" />
        </label>
      </div>

      {state.message ? <p className="form-message form-message--error">{state.message}</p> : null}

      <SubmitButton
        className="primary-cta primary-cta--wide"
        dataTestId="create-couple-submit"
        idleLabel="Create couple space"
        pendingLabel="Creating..."
      />
    </form>
  );
}
