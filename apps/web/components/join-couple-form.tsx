"use client";

import { useActionState } from "react";
import { joinCoupleSpaceAction } from "@/app/app/actions";
import { SubmitButton } from "./submit-button";

type JoinCoupleFormProps = {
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

export function JoinCoupleForm({ defaultDisplayName = "" }: JoinCoupleFormProps) {
  const [state, formAction] = useActionState(joinCoupleSpaceAction, initialOnboardingActionState);

  return (
    <form action={formAction} className="onboarding-card onboarding-card--join" data-testid="join-couple-form">
      <p className="section-eyebrow">Join with invite code</p>
      <h2 className="preview-title">Connect to your partner&apos;s space.</h2>
      <p className="section-copy">
        Invite codes are couple-specific and the database rejects any third member once the space has
        two people.
      </p>

      <div className="form-grid">
        <label className="field">
          <span className="field__label">Your display name</span>
          <input className="field__input" defaultValue={defaultDisplayName} name="displayName" />
        </label>

        <label className="field">
          <span className="field__label">Invite code</span>
          <input className="field__input field__input--invite" name="inviteCode" placeholder="ABCD1234" />
        </label>

        <label className="field">
          <span className="field__label">Your birthday (optional)</span>
          <input className="field__input" name="birthDate" type="date" />
        </label>
      </div>

      {state.message ? <p className="form-message form-message--error">{state.message}</p> : null}

      <SubmitButton
        className="secondary-cta secondary-cta--wide"
        dataTestId="join-couple-submit"
        idleLabel="Join couple space"
        pendingLabel="Joining..."
      />
    </form>
  );
}
