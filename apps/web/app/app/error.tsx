"use client";

import { RouteErrorPanel } from "@/components/route-error-panel";

type ProtectedAppErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ProtectedAppError({ error, reset }: ProtectedAppErrorProps) {
  return (
    <RouteErrorPanel
      noteBody="The wall is still here. We just need another quiet moment to hang everything back in place."
      noteCaption="Wall recovery"
      onRetry={reset}
      title="The memory wall could not load."
    >
      <p className="section-copy">
        {error.message || "A temporary loading problem interrupted the shared wall."}
      </p>
    </RouteErrorPanel>
  );
}
