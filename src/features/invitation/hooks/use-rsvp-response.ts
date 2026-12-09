"use client";

import { useCallback, useState } from "react";
import { respondToInvitationAction } from "../actions/rsvp-actions";
import type { Guest, RsvpStatus } from "../domain/invitation";

export interface RsvpResponse {
  readonly status: RsvpStatus;
  readonly selectedGuestIds: ReadonlySet<string>;
  readonly hasJustConfirmed: boolean;
  readonly hasJustDeferred: boolean;
  readonly hasJustDeclined: boolean;
  readonly toggleGuest: (guestId: string) => void;
  readonly confirmPresence: () => void;
  readonly deferConfirmation: () => void;
  readonly declinePresence: () => void;
}

interface UseRsvpResponseOptions {
  readonly guests: readonly Guest[];
  readonly initialStatus: RsvpStatus;
}

type RsvpRequest =
  | { readonly answer: "deferred" }
  | { readonly answer: "declined" }
  | { readonly answer: "confirmed"; readonly confirmedGuestNames: readonly string[] };

export function useRsvpResponse({ guests, initialStatus }: UseRsvpResponseOptions): RsvpResponse {
  const [status, setStatus] = useState<RsvpStatus>(initialStatus);
  const [hasJustConfirmed, setHasJustConfirmed] = useState(false);
  const [hasJustDeferred, setHasJustDeferred] = useState(false);
  const [hasJustDeclined, setHasJustDeclined] = useState(false);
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

  const persistAnswer = useCallback(async (request: RsvpRequest): Promise<boolean> => {
    try {
      const result = await respondToInvitationAction(request);
      return result.isRecorded;
    } catch (error: unknown) {
      console.warn("[convite] Não foi possível registrar a resposta agora", error);
      return false;
    }
  }, []);

  const confirmPresence = useCallback(() => {
    const confirmedGuests = guests.filter((guest) => selectedGuestIds.has(guest.id));
    if (confirmedGuests.length === 0 && guests.length > 0) return;

    const confirmedGuestNames =
      confirmedGuests.length > 0 ? confirmedGuests.map((guest) => guest.fullName) : guests.map((guest) => guest.fullName);
    const previousStatus = status;

    setHasJustDeferred(false);
    setHasJustDeclined(false);
    setHasJustConfirmed(true);
    setStatus("confirmed");

    void persistAnswer({ answer: "confirmed", confirmedGuestNames }).then((isRecorded) => {
      if (isRecorded) return;
      setHasJustConfirmed(false);
      setStatus(previousStatus);
    });
  }, [guests, persistAnswer, selectedGuestIds, status]);

  const deferConfirmation = useCallback(() => {
    if (status === "confirmed" || hasJustDeferred) return;

    const previousStatus = status;
    setHasJustDeclined(false);
    setHasJustDeferred(true);
    setStatus("deferred");

    void persistAnswer({ answer: "deferred" }).then((isRecorded) => {
      if (isRecorded) return;
      setHasJustDeferred(false);
      setStatus(previousStatus);
    });
  }, [hasJustDeferred, persistAnswer, status]);

  const declinePresence = useCallback(() => {
    if (hasJustDeclined) return;

    const previousStatus = status;
    const previousSelection = selectedGuestIds;
    setHasJustConfirmed(false);
    setHasJustDeferred(false);
    setHasJustDeclined(true);
    setSelectedGuestIds(new Set());
    setStatus("declined");

    void persistAnswer({ answer: "declined" }).then((isRecorded) => {
      if (isRecorded) return;
      setHasJustDeclined(false);
      setSelectedGuestIds(previousSelection);
      setStatus(previousStatus);
    });
  }, [hasJustDeclined, persistAnswer, selectedGuestIds, status]);

  return {
    status,
    selectedGuestIds,
    hasJustConfirmed,
    hasJustDeferred,
    hasJustDeclined,
    toggleGuest,
    confirmPresence,
    deferConfirmation,
    declinePresence,
  };
}
