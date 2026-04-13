"use client";

import { useFormStatus } from "react-dom";

type SubmitButtonProps = {
  className?: string;
  dataTestId?: string;
  idleLabel: string;
  pendingLabel?: string;
};

export function SubmitButton({
  className,
  dataTestId,
  idleLabel,
  pendingLabel = "Working..."
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      className={className}
      data-testid={dataTestId}
      disabled={pending}
      type="submit"
    >
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}
