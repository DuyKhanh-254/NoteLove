"use client";

import { useActionState } from "react";
import { requestEmailSignInAction } from "@/app/sign-in/actions";
import { SubmitButton } from "./submit-button";

type SignInCardProps = {
  initialMessage?: string | null;
};

type SignInActionState = {
  status: "idle" | "success" | "error";
  message: string | null;
};

const initialSignInActionState: SignInActionState = {
  status: "idle",
  message: null
};

function getVisibleMessage(state: SignInActionState, initialMessage?: string | null) {
  if (state.message) {
    return {
      status: state.status,
      text: state.message
    };
  }

  if (initialMessage) {
    return {
      status: "error" as const,
      text: initialMessage
    };
  }

  return null;
}

export function SignInCard({ initialMessage }: SignInCardProps) {
  const [state, formAction] = useActionState(requestEmailSignInAction, initialSignInActionState);
  const visibleMessage = getVisibleMessage(state, initialMessage);

  return (
    <section className="auth-card" data-testid="sign-in-card">
      <p className="section-eyebrow">Secure sign-in</p>
      <h1 className="section-title">Enter your shared keepsake space.</h1>
      <p className="section-copy">
        Use your email and we&apos;ll send a secure sign-in link. Once you&apos;re inside, you can
        create a couple space or join one with an invite code.
      </p>

      <form action={formAction} className="auth-form" data-testid="sign-in-form">
        <label className="field">
          <span className="field__label">Email</span>
          <input
            autoComplete="email"
            className="field__input"
            name="email"
            placeholder="you@example.com"
            type="email"
          />
        </label>

        {visibleMessage ? (
          <p
            className={`form-message form-message--${visibleMessage.status === "success" ? "success" : "error"}`}
          >
            {visibleMessage.text}
          </p>
        ) : null}

        <SubmitButton
          className="primary-cta primary-cta--wide"
          dataTestId="sign-in-submit"
          idleLabel="Send sign-in link"
          pendingLabel="Sending..."
        />
      </form>
    </section>
  );
}
