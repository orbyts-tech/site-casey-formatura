export interface StaticPixPayloadInput {
  readonly pixKey: string;
  readonly receiverName: string;
  readonly receiverCity: string;
  readonly amountInCents: number;
  readonly transactionId: string;
  readonly description?: string;
}

const PIX_GUI = "br.gov.bcb.pix";
const MAX_FIELD_LENGTH = 99;
const FIELD_HEADER_LENGTH = 4;
const MAX_PIX_KEY_LENGTH = MAX_FIELD_LENGTH - FIELD_HEADER_LENGTH * 2 - PIX_GUI.length;
const MAX_DESCRIPTION_LENGTH = 40;
const MAX_RECEIVER_NAME_LENGTH = 25;
const MAX_RECEIVER_CITY_LENGTH = 15;
const MAX_TRANSACTION_ID_LENGTH = 25;
const LEGACY_EXAMPLE_PIX_KEY = "casey@exemplo.com";

const PIX_KEY_PATTERNS = [
  /^\d{11}$/,
  /^[A-Z0-9]{12}\d{2}$/,
  /^\+[1-9]\d{1,14}$/,
  /^[a-z0-9.!#$'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/,
  /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/,
];

function normalizePixKey(rawKey: string): string {
  const key = rawKey.trim();
  if (/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(key)) return key.replace(/[.-]/g, "");
  if (/^(?:[a-z\d]{12}\d{2}|[a-z\d]{2}\.[a-z\d]{3}\.[a-z\d]{3}\/[a-z\d]{4}-\d{2})$/i.test(key)) {
    return key.replace(/[./-]/g, "").toUpperCase();
  }
  if (/^\(\d{2}\) *\d{4,5}-?\d{4}$/.test(key)) return `+55${key.replace(/\D/g, "")}`;
  if (/^\+\d[\d ()-]*$/.test(key)) return `+${key.replace(/\D/g, "")}`;
  return key.toLowerCase();
}

function toBrCodeSafeText(text: string, maxLength: number): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9 .,@+\-_]/g, "")
    .trim()
    .slice(0, maxLength)
    .trimEnd();
}

function formatField(fieldId: string, value: string): string {
  if (value.length > MAX_FIELD_LENGTH) {
    throw new Error(`Campo Pix ${fieldId} excede ${MAX_FIELD_LENGTH} caracteres.`);
  }
  return `${fieldId}${value.length.toString().padStart(2, "0")}${value}`;
}

export function calculateCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(payload)) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

// Follows the BR Code (EMV® QRCPS-MPM) layout defined by the Banco Central for static Pix charges.
export function buildStaticPixPayload(input: StaticPixPayloadInput): string {
  if (!Number.isInteger(input.amountInCents) || input.amountInCents <= 0) {
    throw new Error("O valor do Pix deve ser um número inteiro de centavos maior que zero.");
  }

  const transactionId =
    input.transactionId.replace(/[^a-zA-Z0-9]/g, "").slice(0, MAX_TRANSACTION_ID_LENGTH) || "***";

  const pixKey = normalizePixKey(input.pixKey);
  const hasValidKeyFormat = pixKey.length <= MAX_PIX_KEY_LENGTH && PIX_KEY_PATTERNS.some((pattern) => pattern.test(pixKey));
  if (!hasValidKeyFormat || pixKey === LEGACY_EXAMPLE_PIX_KEY) {
    throw new Error("PIX_KEY inválida. Configure uma chave registrada no banco da recebedora.");
  }

  const receiverName = toBrCodeSafeText(input.receiverName, MAX_RECEIVER_NAME_LENGTH);
  const receiverCity = toBrCodeSafeText(input.receiverCity, MAX_RECEIVER_CITY_LENGTH);
  if (!receiverName) throw new Error("PIX_RECEIVER_NAME não contém caracteres aceitos no BR Code.");
  if (!receiverCity) throw new Error("PIX_RECEIVER_CITY não contém caracteres aceitos no BR Code.");

  const requiredMerchantFields = formatField("00", PIX_GUI) + formatField("01", pixKey);
  const descriptionSpace = MAX_FIELD_LENGTH - requiredMerchantFields.length - FIELD_HEADER_LENGTH;
  const description = descriptionSpace > 0
    ? toBrCodeSafeText(input.description ?? "", Math.min(descriptionSpace, MAX_DESCRIPTION_LENGTH))
    : "";
  const merchantAccountInformation = requiredMerchantFields + (description ? formatField("02", description) : "");

  const payloadWithoutCrc = [
    formatField("00", "01"),
    formatField("26", merchantAccountInformation),
    formatField("52", "0000"),
    formatField("53", "986"),
    formatField("54", (input.amountInCents / 100).toFixed(2)),
    formatField("58", "BR"),
    formatField("59", receiverName),
    formatField("60", receiverCity),
    formatField("62", formatField("05", transactionId)),
    "6304",
  ].join("");

  return `${payloadWithoutCrc}${calculateCrc16Ccitt(payloadWithoutCrc)}`;
}
