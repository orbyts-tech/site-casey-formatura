export const GREETING_PREFIXES = ["Querida", "Querido", "Queridas", "Queridos", "Olá"] as const;
export type GreetingPrefix = (typeof GREETING_PREFIXES)[number];

export const INVITATION_RSVP_STATUSES = ["pending", "confirmed", "deferred", "declined"] as const;
export type InvitationRsvpStatus = (typeof INVITATION_RSVP_STATUSES)[number];
export type InvitationRsvpAnswer = Exclude<InvitationRsvpStatus, "pending">;

export const MAX_GUESTS_PER_INVITATION = 12;
export const INVITATION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{22}$/;

export interface InvitationRecord {
  readonly id: string;
  readonly token: string;
  readonly greetingPrefix: GreetingPrefix;
  readonly greetingName: string;
  readonly guestNames: readonly string[];
  readonly confirmedGuestNames: readonly string[];
  readonly rsvpStatus: InvitationRsvpStatus;
  readonly respondedAt: string | null;
  readonly openedAt: string | null;
  readonly createdAt: string;
}

export interface NewInvitationRecord {
  readonly id: string;
  readonly token: string;
  readonly greetingPrefix: GreetingPrefix;
  readonly greetingName: string;
  readonly guestNames: readonly string[];
}

export interface InvitationRsvpUpdate {
  readonly status: InvitationRsvpAnswer;
  readonly confirmedGuestNames: readonly string[];
  readonly respondedAt: string;
}

export interface InvitationRepository {
  create(invitation: NewInvitationRecord): Promise<InvitationRecord>;
  listAll(): Promise<readonly InvitationRecord[]>;
  findByToken(token: string): Promise<InvitationRecord | null>;
  findById(id: string): Promise<InvitationRecord | null>;
  updateRsvpResponse(id: string, update: InvitationRsvpUpdate): Promise<void>;
  markOpened(id: string, openedAt: string): Promise<void>;
  delete(id: string): Promise<void>;
}

export function formatGreetingLine(greetingPrefix: GreetingPrefix, greetingName: string): string {
  return greetingPrefix === "Olá" ? `Olá, ${greetingName}` : `${greetingPrefix} ${greetingName}`;
}

export function isValidInvitationToken(token: string): boolean {
  return INVITATION_TOKEN_PATTERN.test(token);
}

/** Everyone who can be marked on this invitation (primary + companions). */
export function resolvePartyNames(invitation: Pick<InvitationRecord, "guestNames" | "greetingName">): readonly string[] {
  return invitation.guestNames.length > 0 ? invitation.guestNames : [invitation.greetingName];
}

export function resolveConfirmedGuestNames(invitation: InvitationRecord): readonly string[] {
  if (invitation.rsvpStatus !== "confirmed") return [];
  if (invitation.confirmedGuestNames.length > 0) return invitation.confirmedGuestNames;
  return resolvePartyNames(invitation);
}

/** Single-guest invites skip the ceremony after confirmation and open the guest area. */
export function shouldEnterGuestArea(invitation: InvitationRecord): boolean {
  const partyNames = resolvePartyNames(invitation);
  if (partyNames.length !== 1) return false;
  return resolveConfirmedGuestNames(invitation).length === 1;
}

// "Confirmar depois" must never undo a confirmation the guest already gave.
export function canApplyRsvpAnswer(
  currentStatus: InvitationRsvpStatus,
  answer: InvitationRsvpAnswer,
): boolean {
  if (currentStatus === "confirmed" && answer === "deferred") return false;
  if (currentStatus === "deferred" && answer === "deferred") return false;
  if (currentStatus === "declined" && answer === "declined") return false;
  return true;
}

export interface RsvpSummary {
  readonly totalInvitations: number;
  readonly confirmedInvitations: number;
  readonly deferredInvitations: number;
  readonly declinedInvitations: number;
  readonly pendingInvitations: number;
  readonly confirmedGuests: number;
  readonly openedInvitations: number;
}

export function summarizeRsvp(invitations: readonly InvitationRecord[]): RsvpSummary {
  const countByStatus = (status: InvitationRsvpStatus) =>
    invitations.filter((invitation) => invitation.rsvpStatus === status).length;

  return {
    totalInvitations: invitations.length,
    confirmedInvitations: countByStatus("confirmed"),
    deferredInvitations: countByStatus("deferred"),
    declinedInvitations: countByStatus("declined"),
    pendingInvitations: countByStatus("pending"),
    confirmedGuests: invitations.reduce(
      (total, invitation) => total + resolveConfirmedGuestNames(invitation).length,
      0,
    ),
    openedInvitations: invitations.filter((invitation) => invitation.openedAt !== null).length,
  };
}
