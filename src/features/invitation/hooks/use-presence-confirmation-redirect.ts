"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/routes";

const RESPONSE_FEEDBACK_DURATION_MS = 1_600;

export function usePresenceConfirmationRedirect(
  hasResponded: boolean,
  shouldPrefetch: boolean,
): void {
  const router = useRouter();

  useEffect(() => {
    if (!shouldPrefetch) return;
    router.prefetch(ROUTES.journey);
  }, [router, shouldPrefetch]);

  useEffect(() => {
    if (!hasResponded) return;

    const timeoutId = window.setTimeout(
      () => router.push(ROUTES.journey),
      RESPONSE_FEEDBACK_DURATION_MS,
    );
    return () => window.clearTimeout(timeoutId);
  }, [router, hasResponded]);
}
