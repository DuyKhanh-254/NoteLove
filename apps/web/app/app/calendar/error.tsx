"use client";

import { RouteErrorPanel } from "@/components/route-error-panel";

type CalendarErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function CalendarError({ error, reset }: CalendarErrorProps) {
  return (
    <RouteErrorPanel
      actionHref="/app"
      actionLabel="Back to wall"
      noteBody="Dates, birthdays, and little reminders are still safe. The calendar just needs another pass."
      noteCaption="Calendar recovery"
      onRetry={reset}
      title="The calendar could not load."
    >
      <p className="section-copy">
        {error.message || "A temporary loading problem interrupted the calendar."}
      </p>
    </RouteErrorPanel>
  );
}
