import { InvitationExperience } from "@/features/invitation/components/invitation-experience";
import { shouldEnterGuestArea } from "@/features/invitation/domain/invitation-record";
import {
  getCurrentGuestInvitation,
  getCurrentInvitationRecord,
} from "@/features/invitation/server/guest-invitation-session";
import { HomeEntryGate } from "@/features/journey/components/home-entry-gate";
import { JourneyScreen } from "@/features/journey/components/journey-screen";

export default async function HomePage() {
  const [invitation, invitationRecord] = await Promise.all([
    getCurrentGuestInvitation(),
    getCurrentInvitationRecord(),
  ]);

  return (
    <HomeEntryGate
      shouldEnterGuestArea={invitationRecord ? shouldEnterGuestArea(invitationRecord) : false}
      firstVisitScreen={<InvitationExperience invitation={invitation} />}
      returningGuestScreen={<JourneyScreen />}
    />
  );
}
