"use client";

import { useState, type FormEvent } from "react";
import type { GreetingPrefix } from "@/features/invitation/domain/invitation-record";
import type { FieldErrors } from "@/lib/action-result";
import { createInvitationAction, type CreatedInvitation } from "../actions/invitation-admin-actions";
import { useAdminMutation } from "./use-admin-mutation";

export interface CreatedInvitationSummary extends CreatedInvitation {
  readonly greetingPrefix: GreetingPrefix;
  readonly greetingName: string;
}

const splitCompanionNames = (companionNamesText: string): string[] =>
  companionNamesText
    .split(/\r?\n/)
    .map((guestName) => guestName.trim())
    .filter((guestName) => guestName.length > 0);

export function useCreateInvitationForm() {
  const [greetingPrefix, setGreetingPrefix] = useState<GreetingPrefix>("Querida");
  const [primaryGuestName, setPrimaryGuestName] = useState("");
  const [companionNamesText, setCompanionNamesText] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [createdInvitation, setCreatedInvitation] = useState<CreatedInvitationSummary | null>(null);
  const { isPending: isCreating, errorMessage, run: runCreateInvitation } = useAdminMutation(createInvitationAction);

  const companionNames = splitCompanionNames(companionNamesText);

  const submitInvitation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedPrimaryGuestName = primaryGuestName.trim();
    const result = await runCreateInvitation({
      greetingPrefix,
      primaryGuestName: trimmedPrimaryGuestName,
      companionNames,
    });

    if (!result.isSuccess) {
      setFieldErrors(result.fieldErrors ?? {});
      return;
    }

    setFieldErrors({});
    setCreatedInvitation({
      ...result.data,
      greetingPrefix,
      greetingName: trimmedPrimaryGuestName,
    });
    setPrimaryGuestName("");
    setCompanionNamesText("");
  };

  const startAnotherInvitation = () => setCreatedInvitation(null);

  return {
    greetingPrefix,
    setGreetingPrefix,
    primaryGuestName,
    setPrimaryGuestName,
    companionNamesText,
    setCompanionNamesText,
    companionNames,
    fieldErrors,
    errorMessage,
    isCreating,
    createdInvitation,
    submitInvitation,
    startAnotherInvitation,
  };
}
