import assert from "node:assert/strict";
import { test } from "node:test";
import { formatCpf, normalizeCpfPixKey } from "../src/features/gifts/domain/pix-cpf.ts";

test("normaliza o CPF da chave Pix e formata para exibição", () => {
  assert.equal(normalizeCpfPixKey("123.456.789-09"), "12345678909");
  assert.equal(normalizeCpfPixKey("12345678909"), "12345678909");
  assert.equal(formatCpf("12345678909"), "123.456.789-09");
});

test("rejeita chave Pix que não é CPF", () => {
  assert.equal(normalizeCpfPixKey("123456789012"), null);
  assert.equal(normalizeCpfPixKey("casey@example.com"), null);
});
