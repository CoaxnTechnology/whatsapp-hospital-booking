"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Renders nothing — just periodically re-fetches this route's server data
 * in the background (router.refresh(), not a full page reload) so dashboard
 * pages feel live when a WhatsApp booking/reschedule/cancel comes in,
 * instead of staff needing to manually refresh the browser. Pauses while
 * the tab isn't visible so it doesn't do pointless work in a background tab.
 */
export function AutoRefresh({ intervalMs = 10000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}
