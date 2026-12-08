"use client";

import { useCallback, useEffect, useState } from "react";
import type { InvitationPhase } from "../domain/invitation";

export const RSVP_ACTIONS_DELAY_MS = 10_000;

interface PhaseTransition {
  readonly nextPhase: InvitationPhase;
  readonly afterMs: number;
}

const AUTOMATIC_TRANSITIONS: Partial<Record<InvitationPhase, PhaseTransition>> = {
  unsealing: { nextPhase: "letterRising", afterMs: 1_250 },
  letterRising: { nextPhase: "revealed", afterMs: 1_300 },
};

export interface InvitationFlow {
  readonly phase: InvitationPhase;
  readonly isSealed: boolean;
  readonly isRevealed: boolean;
  readonly areRsvpActionsVisible: boolean;
  readonly openEnvelope: () => void;
}

interface UseInvitationFlowOptions {
  readonly shouldResumeRsvp?: boolean;
}

export function useInvitationFlow({ shouldResumeRsvp = false }: UseInvitationFlowOptions = {}): InvitationFlow {
  const [phase, setPhase] = useState<InvitationPhase>(shouldResumeRsvp ? "revealed" : "sealed");
  const [areRsvpActionsVisible, setAreRsvpActionsVisible] = useState(shouldResumeRsvp);

  const openEnvelope = useCallback(() => {
    setPhase((currentPhase) => (currentPhase === "sealed" ? "unsealing" : currentPhase));
  }, []);

  useEffect(() => {
    const transition = AUTOMATIC_TRANSITIONS[phase];
    if (!transition) return;

    const timeoutId = window.setTimeout(() => setPhase(transition.nextPhase), transition.afterMs);
    return () => window.clearTimeout(timeoutId);
  }, [phase]);

  useEffect(() => {
    if (phase !== "revealed" || shouldResumeRsvp) return;

    const timeoutId = window.setTimeout(() => setAreRsvpActionsVisible(true), RSVP_ACTIONS_DELAY_MS);
    return () => window.clearTimeout(timeoutId);
  }, [phase, shouldResumeRsvp]);

  return {
    phase,
    isSealed: phase === "sealed",
    isRevealed: phase === "revealed",
    areRsvpActionsVisible,
    openEnvelope,
  };
}
