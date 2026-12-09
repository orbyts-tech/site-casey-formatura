"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CalendarClock, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Guest, RsvpStatus } from "../domain/invitation";
import { RSVP_SECTION_ID } from "../hooks/use-scroll-to-rsvp";
import { ELEGANT_EASE } from "@/lib/motion";

interface RsvpPanelProps {
  readonly status: RsvpStatus;
  readonly guests: readonly Guest[];
  readonly selectedGuestIds: ReadonlySet<string>;
  readonly hasJustConfirmed: boolean;
  readonly hasJustDeferred: boolean;
  readonly hasJustDeclined: boolean;
  readonly onToggleGuest: (guestId: string) => void;
  readonly onConfirmPresence: () => void;
  readonly onDeferConfirmation: () => void;
  readonly onDeclinePresence: () => void;
}

const FEEDBACK_BY_STATUS: Record<Exclude<RsvpStatus, "pending">, { title: string; message: string }> = {
  confirmed: {
    title: "Presença confirmada!",
    message: "Que alegria ter vocês comigo! Levando você para conhecer a jornada…",
  },
  deferred: {
    title: "Tudo bem!",
    message: "Você pode voltar a este convite e confirmar a presença quando quiser.",
  },
  declined: {
    title: "Sentiremos sua falta!",
    message: "Obrigada por avisar. Se os planos mudarem, você pode voltar a este convite quando quiser.",
  },
};

export function RsvpPanel({
  status,
  guests,
  selectedGuestIds,
  hasJustConfirmed,
  hasJustDeferred,
  hasJustDeclined,
  onToggleGuest,
  onConfirmPresence,
  onDeferConfirmation,
  onDeclinePresence,
}: RsvpPanelProps) {
  const hasGuestChoices = guests.length > 0;
  const selectedCount = selectedGuestIds.size;
  const canConfirm = !hasGuestChoices || selectedCount > 0;
  const feedbackKey: Exclude<RsvpStatus, "pending"> | null = hasJustConfirmed
    ? "confirmed"
    : hasJustDeferred
      ? "deferred"
      : hasJustDeclined
        ? "declined"
        : null;
  const shouldShowForm = feedbackKey === null;

  return (
    <motion.section
      id={RSVP_SECTION_ID}
      aria-live="polite"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      transition={{ duration: 0.9, ease: ELEGANT_EASE }}
      className="scroll-mt-24 overflow-hidden"
    >
      <div className="pt-8 text-center">
        <span className="mx-auto block h-px w-full bg-gold-soft/70" />
        <h2 className="mt-8 font-serif text-[1.55rem] text-forest sm:text-3xl">Você vem celebrar comigo?</h2>

        <AnimatePresence mode="wait">
          {shouldShowForm ? (
            <motion.div
              key="actions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.6, delay: 0.25, ease: ELEGANT_EASE }}
            >
              {hasGuestChoices ? (
                <fieldset className="mx-auto mt-5 max-w-sm text-left">
                  <legend className="sr-only">Quem confirma presença</legend>
                  <p className="text-center text-sm text-ink-soft">Marque quem vai estar comigo nesse dia.</p>
                  <ul className="mt-4 flex flex-col gap-2.5">
                    {guests.map((guest) => {
                      const isSelected = selectedGuestIds.has(guest.id);
                      return (
                        <li key={guest.id}>
                          <label
                            className={`flex cursor-pointer items-center gap-3 rounded-md border px-3.5 py-3 transition-colors ${
                              isSelected
                                ? "border-forest/40 bg-sage/50"
                                : "border-gold-soft/70 bg-paper hover:border-gold"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => onToggleGuest(guest.id)}
                              className="size-4 accent-forest"
                            />
                            <span className="min-w-0 flex-1 font-serif text-base text-forest">{guest.fullName}</span>
                            <span
                              className={`text-[0.65rem] uppercase tracking-[0.16em] ${
                                isSelected ? "text-gold" : "text-ink-soft/70"
                              }`}
                            >
                              {isSelected ? "Confirmado" : "Pendente"}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </fieldset>
              ) : (
                <p className="mt-2 text-sm text-ink-soft">Sua resposta me ajuda a preparar tudo com carinho.</p>
              )}

              {status === "deferred" && (
                <p className="mt-4 text-sm text-ink-soft">
                  Você escolheu confirmar depois — pode marcar quem vem e confirmar agora.
                </p>
              )}

              {status === "declined" && (
                <p className="mt-4 text-sm text-ink-soft">
                  Você informou que não conseguiria ir — se mudou de ideia, pode confirmar agora.
                </p>
              )}

              <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <Button
                  onClick={onConfirmPresence}
                  disabled={!canConfirm}
                  trailingIcon={<ArrowUpRight className="size-4" strokeWidth={1.5} />}
                >
                  {status === "confirmed" ? "Atualizar confirmação" : "Confirmar presença"}
                </Button>
                {status === "pending" && (
                  <Button
                    variant="secondary"
                    onClick={onDeferConfirmation}
                    trailingIcon={<CalendarClock className="size-4" strokeWidth={1.5} />}
                  >
                    Confirmar presença depois
                  </Button>
                )}
              </div>

              {status !== "declined" && (
                <button
                  type="button"
                  onClick={onDeclinePresence}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 text-sm text-ink-soft underline-offset-4 transition-colors hover:text-forest hover:underline"
                >
                  <X className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                  Não conseguirei comparecer
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={feedbackKey}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: ELEGANT_EASE }}
              className="mt-6 flex flex-col items-center"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-forest text-paper">
                <Check className="size-5" strokeWidth={1.5} />
              </span>
              <p className="mt-4 font-serif text-2xl text-forest">{FEEDBACK_BY_STATUS[feedbackKey].title}</p>
              <p className="mt-1 max-w-xs text-sm text-ink-soft">{FEEDBACK_BY_STATUS[feedbackKey].message}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
