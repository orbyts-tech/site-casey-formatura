import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { InvitationExperience } from "@/features/invitation/components/invitation-experience";
import { shouldEnterGuestArea } from "@/features/invitation/domain/invitation-record";
import {
  getCurrentGuestInvitation,
  getCurrentInvitationRecord,
} from "@/features/invitation/server/guest-invitation-session";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Seu convite • Casey • Formatura em Psicologia 2027",
};

export default async function InvitationPage() {
  const invitationRecord = await getCurrentInvitationRecord();
  if (invitationRecord && shouldEnterGuestArea(invitationRecord)) {
    redirect(ROUTES.home);
  }

  const invitation = await getCurrentGuestInvitation();
  return <InvitationExperience invitation={invitation} />;
}
