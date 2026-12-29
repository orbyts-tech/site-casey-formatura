import { priceCart, type CartLine } from "../domain/cart";
import type { Gift } from "../domain/gift";
import {
  EmptyGiftCartError,
  type GiftContributionRepository,
  type NewGiftContribution,
  type PixReceiver,
} from "../domain/gift-contribution";
import { formatCpf, normalizeCpfPixKey } from "../domain/pix-cpf";

export interface CreateGiftContributionRequest {
  readonly giverName: string;
  readonly message: string | null;
  readonly lines: readonly CartLine[];
  readonly invitationId: string | null;
}

export interface CreateGiftContributionDependencies {
  readonly catalog: readonly Gift[];
  readonly repository: GiftContributionRepository;
  readonly pixReceiver: PixReceiver;
  readonly generateId: () => string;
}

export interface CreatedGiftContribution {
  readonly contributionId: string;
  readonly pixCpf: string;
  readonly pixCpfFormatted: string;
  readonly totalInCents: number;
  readonly receiverName: string;
}

function toPixTransactionId(contributionId: string): string {
  return `CASEY${contributionId.replace(/-/g, "").toUpperCase()}`.slice(0, 25);
}

export async function createGiftContribution(
  request: CreateGiftContributionRequest,
  { catalog, repository, pixReceiver, generateId }: CreateGiftContributionDependencies,
): Promise<CreatedGiftContribution> {
  const pricedCart = priceCart(request.lines, catalog);
  if (pricedCart.lines.length === 0) throw new EmptyGiftCartError();

  const pixCpf = normalizeCpfPixKey(pixReceiver.pixKey);
  if (!pixCpf) {
    throw new Error("PIX_KEY inválida. Configure o CPF da recebedora.");
  }

  const contributionId = generateId();
  const pixTransactionId = toPixTransactionId(contributionId);

  const contribution: NewGiftContribution = {
    id: contributionId,
    giverName: request.giverName,
    message: request.message,
    items: pricedCart.lines.map(({ gift, quantity }) => ({
      giftId: gift.id,
      giftName: gift.name,
      quantity,
      unitPriceInCents: gift.priceInCents,
    })),
    totalInCents: pricedCart.totalInCents,
    pixTransactionId,
    invitationId: request.invitationId,
  };

  await repository.create(contribution);

  return {
    contributionId,
    pixCpf,
    pixCpfFormatted: formatCpf(pixCpf),
    totalInCents: pricedCart.totalInCents,
    receiverName: pixReceiver.receiverName,
  };
}
