import {
  MAX_GUESTS_PER_INVITATION,
  type GreetingPrefix,
  type InvitationRecord,
  type InvitationRepository,
} from "../domain/invitation-record";

export interface CreateInvitationRequest {
  readonly greetingPrefix: GreetingPrefix;
  readonly primaryGuestName: string;
  readonly companionNames: readonly string[];
}

export interface CreateInvitationDependencies {
  readonly repository: InvitationRepository;
  readonly generateId: () => string;
  readonly generateToken: () => string;
}

function buildGuestNames(primaryGuestName: string, companionNames: readonly string[]): readonly string[] {
  const uniqueCompanions = companionNames.filter(
    (companionName, index) =>
      companionName.localeCompare(primaryGuestName, "pt-BR", { sensitivity: "accent" }) !== 0 &&
      companionNames.findIndex(
        (otherName) => otherName.localeCompare(companionName, "pt-BR", { sensitivity: "accent" }) === 0,
      ) === index,
  );

  return [primaryGuestName, ...uniqueCompanions].slice(0, MAX_GUESTS_PER_INVITATION);
}

export function createInvitation(
  request: CreateInvitationRequest,
  { repository, generateId, generateToken }: CreateInvitationDependencies,
): Promise<InvitationRecord> {
  const guestNames = buildGuestNames(request.primaryGuestName, request.companionNames);

  return repository.create({
    id: generateId(),
    token: generateToken(),
    greetingPrefix: request.greetingPrefix,
    greetingName: request.primaryGuestName,
    guestNames,
  });
}
