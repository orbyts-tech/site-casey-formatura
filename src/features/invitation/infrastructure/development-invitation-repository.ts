import "server-only";
import {
  readDevelopmentCollection,
  updateDevelopmentCollection,
} from "@/infrastructure/development/development-collection-store";
import type {
  InvitationRecord,
  InvitationRepository,
  InvitationRsvpUpdate,
  NewInvitationRecord,
} from "../domain/invitation-record";

const COLLECTION_NAME = "invitations";

function withConfirmedGuestNames(invitation: InvitationRecord): InvitationRecord {
  return {
    ...invitation,
    confirmedGuestNames: invitation.confirmedGuestNames ?? [],
  };
}

export class DevelopmentInvitationRepository implements InvitationRepository {
  async create(invitation: NewInvitationRecord): Promise<InvitationRecord> {
    const createdInvitation: InvitationRecord = {
      ...invitation,
      confirmedGuestNames: [],
      rsvpStatus: "pending",
      respondedAt: null,
      openedAt: null,
      createdAt: new Date().toISOString(),
    };
    await updateDevelopmentCollection<InvitationRecord>(COLLECTION_NAME, (invitations) => [
      createdInvitation,
      ...invitations,
    ]);
    return createdInvitation;
  }

  async listAll(): Promise<readonly InvitationRecord[]> {
    const invitations = await readDevelopmentCollection<InvitationRecord>(COLLECTION_NAME);
    return invitations
      .map(withConfirmedGuestNames)
      .toSorted((first, second) => second.createdAt.localeCompare(first.createdAt));
  }

  async findByToken(token: string): Promise<InvitationRecord | null> {
    const invitations = await readDevelopmentCollection<InvitationRecord>(COLLECTION_NAME);
    const invitation = invitations.find((item) => item.token === token);
    return invitation ? withConfirmedGuestNames(invitation) : null;
  }

  async findById(id: string): Promise<InvitationRecord | null> {
    const invitations = await readDevelopmentCollection<InvitationRecord>(COLLECTION_NAME);
    const invitation = invitations.find((item) => item.id === id);
    return invitation ? withConfirmedGuestNames(invitation) : null;
  }

  async updateRsvpResponse(id: string, update: InvitationRsvpUpdate): Promise<void> {
    await updateDevelopmentCollection<InvitationRecord>(COLLECTION_NAME, (invitations) =>
      invitations.map((invitation) =>
        invitation.id === id
          ? {
              ...invitation,
              rsvpStatus: update.status,
              confirmedGuestNames: update.confirmedGuestNames,
              respondedAt: update.respondedAt,
            }
          : invitation,
      ),
    );
  }

  async markOpened(id: string, openedAt: string): Promise<void> {
    await updateDevelopmentCollection<InvitationRecord>(COLLECTION_NAME, (invitations) =>
      invitations.map((invitation) =>
        invitation.id === id && invitation.openedAt === null ? { ...invitation, openedAt } : invitation,
      ),
    );
  }

  async delete(id: string): Promise<void> {
    await updateDevelopmentCollection<InvitationRecord>(COLLECTION_NAME, (invitations) =>
      invitations.filter((invitation) => invitation.id !== id),
    );
  }
}
