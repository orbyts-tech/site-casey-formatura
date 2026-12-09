"use client";

import { useCallback, useEffect, useState } from "react";
import type { InvitationPhase } from "../domain/invitation";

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
  readonly openEnvelope: () => void;
}

interface UseInvitationFlowOptions {
  readonly shouldResumeRsvp?: boolean;
}

export function useInvitationFlow({ shouldResumeRsvp = false }: UseInvitationFlowOptions = {}): InvitationFlow {
  const [phase, setPhase] = useState<InvitationPhase>(shouldResumeRsvp ? "revealed" : "sealed");

  const openEnvelope = useCallback(() => {
    setPhase((currentPhase) => (currentPhase === "sealed" ? "unsealing" : currentPhase));
  }, []);

  useEffect(() => {
    const transition = AUTOMATIC_TRANSITIONS[phase];
    if (!transition) return;

    const timeoutId = window.setTimeout(() => setPhase(transition.nextPhase), transition.afterMs);
    return () => window.clearTimeout(timeoutId);
  }, [phase]);

  return {
    phase,
    isSealed: phase === "sealed",
    isRevealed: phase === "revealed",
    openEnvelope,
  };
}
