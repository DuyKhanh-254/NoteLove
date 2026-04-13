"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "./site-header";

function getActiveSection(pathname: string): "wall" | "calendar" | "love-days" {
  if (pathname.startsWith("/app/calendar")) {
    return "calendar";
  }

  if (pathname.startsWith("/app/love-days")) {
    return "love-days";
  }

  return "wall";
}

export function AppHeader() {
  const pathname = usePathname();

  return <SiteHeader activeSection={getActiveSection(pathname)} variant="wall" />;
}
