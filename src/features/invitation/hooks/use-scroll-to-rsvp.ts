"use client";

import { useEffect } from "react";

export const RSVP_SECTION_ID = "confirmacao-presenca";

const SCROLL_AFTER_REVEAL_MS = 1_100;

export function useScrollToRsvp(shouldScroll: boolean): void {
  useEffect(() => {
    if (!shouldScroll) return;

    const timeoutId = window.setTimeout(() => {
      document.getElementById(RSVP_SECTION_ID)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, SCROLL_AFTER_REVEAL_MS);

    return () => window.clearTimeout(timeoutId);
  }, [shouldScroll]);
}
