"use server";

import { z } from "zod";
import { getClientIp } from "@/infrastructure/security/client-ip";
import { isWithinRateLimit, RATE_LIMIT_POLICIES } from "@/infrastructure/security/rate-limiter";
import { respondToInvitation } from "../application/respond-to-invitation";
import { getInvitationRepository } from "../infrastructure/invitation-repository-factory";
import { getCurrentInvitationRecord } from "../server/guest-invitation-session";

const rsvpRequestSchema = z.discriminatedUnion("answer", [
  z.object({ answer: z.literal("deferred") }),
  z.object({ answer: z.literal("declined") }),
  z.object({
    answer: z.literal("confirmed"),
    confirmedGuestNames: z.array(z.string().trim().min(1).max(60)).max(12),
  }),
]);

export async function respondToInvitationAction(input: unknown): Promise<{ readonly isRecorded: boolean }> {
  const parsedRequest = rsvpRequestSchema.safeParse(input);
  if (!parsedRequest.success) return { isRecorded: false };

  const invitation = await getCurrentInvitationRecord();
  if (!invitation) return { isRecorded: false };
  if (!(await isWithinRateLimit(RATE_LIMIT_POLICIES.rsvpAnswer, await getClientIp()))) return { isRecorded: false };

  try {
    const isRecorded = await respondToInvitation(invitation, parsedRequest.data, getInvitationRepository());
    return { isRecorded };
  } catch (error) {
    console.error("[convite] Falha ao registrar resposta", error);
    return { isRecorded: false };
  }
}
