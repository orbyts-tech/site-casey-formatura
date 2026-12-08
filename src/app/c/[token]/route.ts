import { NextResponse, type NextRequest } from "next/server";
import { isValidInvitationToken, shouldEnterGuestArea } from "@/features/invitation/domain/invitation-record";
import { getInvitationRepository } from "@/features/invitation/infrastructure/invitation-repository-factory";
import {
  GUEST_INVITATION_COOKIE,
  guestInvitationCookieOptions,
} from "@/features/invitation/server/guest-invitation-session";
import { ROUTES } from "@/lib/routes";

export async function GET(request: NextRequest, context: RouteContext<"/c/[token]">) {
  const { token } = await context.params;
  let destinationPath: string = ROUTES.invitation;

  if (isValidInvitationToken(token)) {
    try {
      const repository = getInvitationRepository();
      const invitation = await repository.findByToken(token);
      if (invitation) {
        await repository.markOpened(invitation.id, new Date().toISOString());
        destinationPath = shouldEnterGuestArea(invitation) ? ROUTES.home : ROUTES.invitation;

        const response = NextResponse.redirect(new URL(destinationPath, request.url));
        response.cookies.set(GUEST_INVITATION_COOKIE, invitation.token, guestInvitationCookieOptions);
        return response;
      }
    } catch (error) {
      console.error("[convite] Falha ao abrir link do convite", error);
    }
  }

  return NextResponse.redirect(new URL(destinationPath, request.url));
}
