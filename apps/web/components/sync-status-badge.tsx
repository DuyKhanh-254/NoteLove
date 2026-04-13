"use client";

import type { RealtimeVisualState } from "@/hooks/use-realtime-sync";

type SyncStatusBadgeProps = {
  className?: string;
  state: RealtimeVisualState;
};

const syncCopy: Record<RealtimeVisualState, string> = {
  live: "Live",
  reconnecting: "Reconnecting",
  syncing: "Syncing"
};

export function SyncStatusBadge({ className, state }: SyncStatusBadgeProps) {
  const badgeClassName = [
    "sync-status-badge",
    `sync-status-badge--${state}`,
    className
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span aria-live="polite" className={badgeClassName}>
      <span aria-hidden="true" className="sync-status-badge__dot" />
      <span className="sync-status-badge__label">{syncCopy[state]}</span>
    </span>
  );
}
