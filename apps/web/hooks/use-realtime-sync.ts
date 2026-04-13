"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export type RealtimeVisualState = "live" | "syncing" | "reconnecting";

type ChannelPhase = "connecting" | "live" | "reconnecting";

export type RealtimeSubscription = {
  filter?: string;
  schema?: "public";
  table: string;
};

type UseRealtimeSyncOptions = {
  channelName: string;
  debounceMs?: number;
  deferWhile?: boolean;
  subscriptions: readonly RealtimeSubscription[];
};

type UseRealtimeSyncResult = {
  beginLocalMutation: () => void;
  endLocalMutation: () => void;
  state: RealtimeVisualState;
};

function deriveVisualState(
  channelPhase: ChannelPhase,
  pendingMutations: number,
  isRefreshScheduled: boolean,
  isRemoteDirty: boolean
): RealtimeVisualState {
  if (channelPhase === "reconnecting") {
    return "reconnecting";
  }

  if (channelPhase === "connecting" || pendingMutations > 0 || isRefreshScheduled || isRemoteDirty) {
    return "syncing";
  }

  return "live";
}

export function useRealtimeSync({
  channelName,
  debounceMs = 180,
  deferWhile = false,
  subscriptions
}: UseRealtimeSyncOptions): UseRealtimeSyncResult {
  const router = useRouter();
  const refreshTimeoutRef = useRef<number | null>(null);
  const dirtyClearTimeoutRef = useRef<number | null>(null);
  const [channelPhase, setChannelPhase] = useState<ChannelPhase>("connecting");
  const [isRefreshScheduled, setIsRefreshScheduled] = useState(false);
  const [isRemoteDirty, setIsRemoteDirty] = useState(false);
  const [pendingMutations, setPendingMutations] = useState(0);

  const isBlocked = deferWhile || pendingMutations > 0;

  const clearScheduledRefresh = useCallback(() => {
    if (refreshTimeoutRef.current === null) {
      return;
    }

    window.clearTimeout(refreshTimeoutRef.current);
    refreshTimeoutRef.current = null;
    setIsRefreshScheduled(false);
  }, []);

  const clearDirtyReset = useCallback(() => {
    if (dirtyClearTimeoutRef.current === null) {
      return;
    }

    window.clearTimeout(dirtyClearTimeoutRef.current);
    dirtyClearTimeoutRef.current = null;
  }, []);

  const markRemoteDirty = useCallback(() => {
    clearDirtyReset();
    setIsRemoteDirty(true);
  }, [clearDirtyReset]);

  const flushRefresh = useCallback(() => {
    if (isBlocked || !isRemoteDirty) {
      return;
    }

    clearScheduledRefresh();
    setIsRefreshScheduled(true);

    refreshTimeoutRef.current = window.setTimeout(() => {
      router.refresh();
      refreshTimeoutRef.current = null;
      setIsRefreshScheduled(false);

      clearDirtyReset();
      dirtyClearTimeoutRef.current = window.setTimeout(() => {
        setIsRemoteDirty(false);
        dirtyClearTimeoutRef.current = null;
      }, 240);
    }, debounceMs);
  }, [clearDirtyReset, clearScheduledRefresh, debounceMs, isBlocked, isRemoteDirty, router]);

  useEffect(() => {
    if (isBlocked) {
      clearScheduledRefresh();
      return;
    }

    if (isRemoteDirty) {
      flushRefresh();
    }
  }, [clearScheduledRefresh, flushRefresh, isBlocked, isRemoteDirty]);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    const channel = supabase.channel(channelName);

    for (const subscription of subscriptions) {
      channel.on(
        "postgres_changes",
        {
          event: "*",
          schema: subscription.schema ?? "public",
          table: subscription.table,
          ...(subscription.filter ? { filter: subscription.filter } : {})
        },
        markRemoteDirty
      );
    }

    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        setChannelPhase("live");
        return;
      }

      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
        setChannelPhase("reconnecting");
      }
    });

    return () => {
      clearScheduledRefresh();
      clearDirtyReset();
      void supabase.removeChannel(channel);
    };
  }, [channelName, clearDirtyReset, clearScheduledRefresh, markRemoteDirty, subscriptions]);

  const state = useMemo(
    () => deriveVisualState(channelPhase, pendingMutations, isRefreshScheduled, isRemoteDirty),
    [channelPhase, isRefreshScheduled, isRemoteDirty, pendingMutations]
  );

  const beginLocalMutation = useCallback(() => {
    clearDirtyReset();
    setPendingMutations((current) => current + 1);
  }, [clearDirtyReset]);

  const endLocalMutation = useCallback(() => {
    setPendingMutations((current) => Math.max(0, current - 1));
  }, []);

  return {
    beginLocalMutation,
    endLocalMutation,
    state
  };
}
