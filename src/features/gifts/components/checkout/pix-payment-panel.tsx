"use client";

import { ArrowLeft, Check, Copy, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import type { PixCheckout } from "../../actions/gift-contribution-actions";
import { formatCentsAsBrl } from "../../domain/money";

interface PixPaymentPanelProps {
  readonly pixCheckout: PixCheckout;
  readonly isConfirming: boolean;
  readonly onConfirmPixSent: () => void;
  readonly onReturnToDetails: () => void;
}

export function PixPaymentPanel({ pixCheckout, isConfirming, onConfirmPixSent, onReturnToDetails }: PixPaymentPanelProps) {
  const { copyStatus, copyText } = useCopyToClipboard();
  const totalLabel = formatCentsAsBrl(pixCheckout.totalInCents);

  const paymentSteps = [
    "Copie o CPF da Casey no botão acima.",
    "Abra o aplicativo do seu banco e escolha pagar com Pix.",
    "Selecione a chave do tipo CPF e cole o número copiado.",
    `Confira se o nome da recebedora é ${pixCheckout.receiverName}, informe o valor de ${totalLabel} e confirme o Pix.`,
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-serif text-2xl text-forest sm:text-3xl">Pague com Pix</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Copie o CPF, entre no seu banco e faça o Pix para essa chave.
        </p>
      </div>

      <div className="flex flex-col gap-4 bg-paper p-5 shadow-[0_24px_50px_-30px_rgba(21,51,38,0.45)] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-ink-soft">Valor do presente</p>
          <p className="mt-1 font-serif text-4xl text-forest">{totalLabel}</p>
          <p className="mt-2 text-sm text-ink-soft">
            Para: <span className="font-serif text-base text-forest">{pixCheckout.receiverName}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="pix-cpf" className="font-serif text-base text-forest">
          CPF da Casey
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="pix-cpf"
            readOnly
            value={pixCheckout.pixCpfFormatted}
            onFocus={(focusEvent) => focusEvent.currentTarget.select()}
            className="min-w-0 flex-1 rounded-md border border-gold-soft bg-paper px-4 py-3 text-center font-serif text-xl tracking-[0.12em] text-forest focus:border-forest focus:outline-none sm:text-left"
          />
          <Button
            variant="secondary"
            onClick={async () => {
              await copyText(pixCheckout.pixCpf);
              const cpfInput = document.getElementById("pix-cpf");
              if (cpfInput instanceof HTMLInputElement) {
                cpfInput.focus();
                cpfInput.select();
              }
            }}
            leadingIcon={
              copyStatus === "copied" ? (
                <Check className="size-4" strokeWidth={1.6} />
              ) : (
                <Copy className="size-4" strokeWidth={1.4} />
              )
            }
            className="sm:min-w-44"
          >
            {copyStatus === "copied" ? "CPF copiado!" : "Copiar CPF"}
          </Button>
        </div>
        {copyStatus === "failed" && (
          <p className="text-sm text-red-700">Não foi possível copiar. Selecione o CPF e copie manualmente.</p>
        )}
      </div>

      <ol className="flex flex-col gap-3 border-y border-gold-soft/60 py-5">
        {paymentSteps.map((paymentStep, index) => (
          <li key={paymentStep} className="flex items-start gap-3 text-sm text-ink">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sage font-serif text-sm text-forest">
              {index + 1}
            </span>
            {paymentStep}
          </li>
        ))}
      </ol>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onReturnToDetails}
          disabled={isConfirming}
          className="inline-flex items-center justify-center gap-2 font-serif text-sm text-ink-soft underline-offset-4 hover:text-forest hover:underline"
        >
          <ArrowLeft className="size-4" strokeWidth={1.4} />
          Voltar e editar
        </button>
        <Button
          onClick={onConfirmPixSent}
          disabled={isConfirming}
          leadingIcon={isConfirming ? <LoaderCircle className="size-5 animate-spin" strokeWidth={1.3} /> : undefined}
          className="sm:min-w-56"
        >
          {isConfirming ? "Registrando…" : "Já fiz o Pix"}
        </Button>
      </div>
    </div>
  );
}
