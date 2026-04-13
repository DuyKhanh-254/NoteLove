"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { LoadingScreen } from "./loading-screen";

type AppEntranceGateProps = {
  children: ReactNode;
  coverAlt?: string;
  coverImageUrl?: string | undefined;
  quote: string;
  subtitle: string;
  title: string;
};

const loadingSessionKey = "ka-app-entrance-seen";

export function AppEntranceGate({
  children,
  coverAlt,
  coverImageUrl,
  quote,
  subtitle,
  title
}: AppEntranceGateProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    const hasSeenLoading = window.sessionStorage.getItem(loadingSessionKey) === "1";

    if (hasSeenLoading) {
      setIsVisible(false);
      return;
    }

    const timeout = window.setTimeout(() => {
      window.sessionStorage.setItem(loadingSessionKey, "1");
      setIsVisible(false);
    }, 1700);

    return () => {
      window.clearTimeout(timeout);
    };
  }, []);

  return (
    <div className="app-entrance-gate">
      {isMounted && isVisible ? (
        <div className="app-entrance-gate__overlay">
          <LoadingScreen
            coverAlt={coverAlt}
            coverImageUrl={coverImageUrl}
            quote={quote}
            subtitle={subtitle}
            title={title}
          />
        </div>
      ) : null}

      <div
        className={`app-entrance-gate__content ${
          isMounted && isVisible ? "app-entrance-gate__content--hidden" : ""
        }`}
      >
        {children}
      </div>
    </div>
  );
}
