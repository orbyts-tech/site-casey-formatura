import assert from "node:assert/strict";
import { test } from "node:test";
import { buildStaticPixPayload, calculateCrc16Ccitt } from "../src/features/gifts/domain/pix-br-code.ts";

const checkout = {
  pixKey: "fulano@example.com",
  receiverName: "Casey da Silva",
  receiverCity: "São Paulo",
  amountInCents: 12505,
  transactionId: "CASEY12345678901234567890",
  description: "Presente formatura Casey",
};

function readFields(payload) {
  const fields = new Map();
  for (let offset = 0; offset < payload.length;) {
    const header = payload.slice(offset, offset + 4);
    assert.match(header, /^\d{4}$/);
    const length = Number(header.slice(2));
    const end = offset + 4 + length;
    assert.ok(length > 0 && end <= payload.length);
    fields.set(header.slice(0, 2), payload.slice(offset + 4, end));
    offset = end;
  }
  return fields;
}

test("reproduz o CRC do exemplo de QR estático do Banco Central (seção 2.6.3)", () => {
  const officialPayload =
    "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D";

  assert.equal(calculateCrc16Ccitt(officialPayload.slice(0, -4)), officialPayload.slice(-4));
});

test("preserva valor, txid e descrição no código gerado para o checkout", () => {
  const payload = buildStaticPixPayload(checkout);
  const fields = readFields(payload);
  const merchantAccount = readFields(fields.get("26"));

  assert.deepEqual([...merchantAccount], [
    ["00", "br.gov.bcb.pix"],
    ["01", checkout.pixKey],
    ["02", checkout.description],
  ]);
  assert.equal(fields.get("54"), "125.05");
  assert.equal(fields.get("59"), checkout.receiverName);
  assert.equal(fields.get("60"), "Sao Paulo");
  assert.equal(readFields(fields.get("62")).get("05"), checkout.transactionId);
  assert.equal(fields.get("63"), calculateCrc16Ccitt(payload.slice(0, -4)));
});

test("normaliza as chaves ao formato DICT sem alterar seus identificadores", () => {
  const cases = [
    ["  FULANO@Example.com  ", "fulano@example.com"],
    ["123.456.789-09", "12345678909"],
    ["00.038.166/0001-05", "00038166000105"],
    ["12.abc.345/01de-35", "12ABC34501DE35"],
    ["+55 (11) 91234-5678", "+5511912345678"],
    ["(11) 91234-5678", "+5511912345678"],
    ["123E4567-E12B-12D1-A456-426655440000", "123e4567-e12b-12d1-a456-426655440000"],
  ];

  for (const [pixKey, expectedKey] of cases) {
    const fields = readFields(buildStaticPixPayload({ ...checkout, pixKey }));
    assert.equal(readFields(fields.get("26")).get("01"), expectedKey);
  }
});

test("preserva a chave inteira quando é preciso reduzir ou omitir a descrição", () => {
  const domain = "@example.com";
  for (const [keyLength, descriptionLength] of [[60, 13], [73, 0], [77, 0]]) {
    const pixKey = `${"a".repeat(keyLength - domain.length)}${domain}`;
    const fields = readFields(buildStaticPixPayload({ ...checkout, pixKey }));
    const accountField = fields.get("26");
    const merchantAccount = readFields(accountField);

    assert.ok(accountField.length <= 99);
    assert.equal(merchantAccount.get("01"), pixKey);
    assert.equal(merchantAccount.get("02")?.length ?? 0, descriptionLength);
    assert.equal(merchantAccount.has("02"), descriptionLength > 0);
  }
});

test("não emite um código com chave fictícia ou fora do formato", () => {
  for (const pixKey of [" Casey@exemplo.com ", "chave-pix", "12.345", "a".repeat(66) + "@example.com"]) {
    assert.throws(() => buildStaticPixPayload({ ...checkout, pixKey }), /PIX_KEY/);
  }
});

test("não emite um código com campos obrigatórios vazios após a normalização", () => {
  assert.throws(() => buildStaticPixPayload({ ...checkout, receiverName: "✨" }), /PIX_RECEIVER_NAME/);
  assert.throws(() => buildStaticPixPayload({ ...checkout, receiverCity: "✨" }), /PIX_RECEIVER_CITY/);
});
