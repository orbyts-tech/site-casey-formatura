import {
  canApplyRsvpAnswer,
  resolvePartyNames,
  type InvitationRecord,
  type InvitationRepository,
  type InvitationRsvpAnswer,
} from "../domain/invitation-record";

export type InvitationRsvpRequest =
  | { readonly answer: "deferred" }
  | { readonly answer: "declined" }
  | { readonly answer: "confirmed"; readonly confirmedGuestNames: readonly string[] };

function orderConfirmedGuests(
  partyNames: readonly string[],
  selectedNames: readonly string[],
): readonly string[] {
  const selectedNameSet = new Set(selectedNames);
  return partyNames.filter((guestName) => selectedNameSet.has(guestName));
}

export async function respondToInvitation(
  invitation: InvitationRecord,
  request: InvitationRsvpRequest,
  repository: InvitationRepository,
  now: Date = new Date(),
): Promise<boolean> {
  const answer: InvitationRsvpAnswer = request.answer;
  if (!canApplyRsvpAnswer(invitation.rsvpStatus, answer)) return false;

  if (request.answer === "deferred" || request.answer === "declined") {
    await repository.updateRsvpResponse(invitation.id, {
      status: request.answer,
      confirmedGuestNames: [],
      respondedAt: now.toISOString(),
    });
    return true;
  }

  const partyNames = resolvePartyNames(invitation);
  const confirmedGuestNames = orderConfirmedGuests(partyNames, request.confirmedGuestNames);
  if (confirmedGuestNames.length === 0) return false;

  const hasSameConfirmation =
    invitation.rsvpStatus === "confirmed" &&
    invitation.confirmedGuestNames.length === confirmedGuestNames.length &&
    invitation.confirmedGuestNames.every((guestName, index) => guestName === confirmedGuestNames[index]);

  if (hasSameConfirmation) return false;

  await repository.updateRsvpResponse(invitation.id, {
    status: "confirmed",
    confirmedGuestNames,
    respondedAt: now.toISOString(),
  });
  return true;
}
