"use client";

import { useCallback, useState } from "react";
import { respondToInvitationAction } from "../actions/rsvp-actions";
import type { Guest, RsvpStatus } from "../domain/invitation";

export interface RsvpResponse {
  readonly status: RsvpStatus;
  readonly selectedGuestIds: ReadonlySet<string>;
  readonly hasJustConfirmed: boolean;
  readonly toggleGuest: (guestId: string) => void;
  readonly confirmPresence: () => void;
  readonly deferConfirmation: () => void;
}

interface UseRsvpResponseOptions {
  readonly guests: readonly Guest[];
  readonly initialStatus: RsvpStatus;
}

function recordAnswerInBackground(
  input: { readonly answer: "deferred" } | { readonly answer: "confirmed"; readonly confirmedGuestNames: readonly string[] },
): void {
  respondToInvitationAction(input).catch((error: unknown) => {
    console.warn("[convite] Não foi possível registrar a resposta agora", error);
  });
}

export function useRsvpResponse({ guests, initialStatus }: UseRsvpResponseOptions): RsvpResponse {
  const [status, setStatus] = useState<RsvpStatus>(initialStatus);
  const [hasJustConfirmed, setHasJustConfirmed] = useState(false);
  const [selectedGuestIds, setSelectedGuestIds] = useState<ReadonlySet<string>>(
    () => new Set(guests.filter((guest) => guest.isConfirmed).map((guest) => guest.id)),
  );

  const toggleGuest = useCallback((guestId: string) => {
    setSelectedGuestIds((currentSelection) => {
      const nextSelection = new Set(currentSelection);
      if (nextSelection.has(guestId)) nextSelection.delete(guestId);
      else nextSelection.add(guestId);
      return nextSelection;
    });
  }, []);

  const confirmPresence = useCallback(() => {
    const confirmedGuests = guests.filter((guest) => selectedGuestIds.has(guest.id));
    if (confirmedGuests.length === 0 && guests.length > 0) return;

    const confirmedGuestNames =
      confirmedGuests.length > 0 ? confirmedGuests.map((guest) => guest.fullName) : guests.map((guest) => guest.fullName);

    setHasJustConfirmed(true);
    setStatus("confirmed");
    recordAnswerInBackground({ answer: "confirmed", confirmedGuestNames });
  }, [guests, selectedGuestIds]);

  const deferConfirmation = useCallback(() => {
    if (status === "confirmed") return;
    setStatus("deferred");
    recordAnswerInBackground({ answer: "deferred" });
  }, [status]);

  return { status, selectedGuestIds, hasJustConfirmed, toggleGuest, confirmPresence, deferConfirmation };
}
