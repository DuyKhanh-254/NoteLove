"use client";

import { RouteErrorPanel } from "@/components/route-error-panel";

type LoveDaysErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function LoveDaysError({ error, reset }: LoveDaysErrorProps) {
  return (
    <RouteErrorPanel
      actionHref="/app"
      actionLabel="Back to wall"
      noteBody="Your milestones are still counted. This page just needs another gentle reload."
      noteCaption="Love Days recovery"
      onRetry={reset}
      title="Love Days could not load."
    >
      <p className="section-copy">
        {error.message || "A temporary loading problem interrupted the milestone view."}
      </p>
    </RouteErrorPanel>
  );
}
