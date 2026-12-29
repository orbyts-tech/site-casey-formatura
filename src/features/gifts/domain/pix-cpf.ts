const CPF_DIGIT_COUNT = 11;

export function normalizeCpfPixKey(rawKey: string): string | null {
  const digits = rawKey.replace(/\D/g, "");
  return digits.length === CPF_DIGIT_COUNT ? digits : null;
}

export function formatCpf(cpfDigits: string): string {
  return cpfDigits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}
