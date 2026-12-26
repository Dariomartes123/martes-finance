/** Dinheiro é sempre um número inteiro de cêntimos. 1 Kz = 100 cêntimos. */
export type Cents = number;

function assertCents(value: number): Cents {
  if (!Number.isSafeInteger(value)) throw new RangeError(`Valor monetário inválido: ${value}`);
  return value;
}

export const sum = (values: readonly Cents[]): Cents =>
  values.reduce((total, v) => assertCents(total + assertCents(v)), 0);

export const subtract = (a: Cents, b: Cents): Cents => assertCents(assertCents(a) - assertCents(b));

/**
 * Converte texto escrito pelo utilizador ("1 250,50") em cêntimos, sem usar decimais flutuantes.
 * Devolve null se o texto não for um valor não negativo com até 2 casas decimais.
 */
export function parseKz(input: string): Cents | null {
  const match = /^(\d{1,3}(?:[ .]\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(input.trim().replace(/\u00a0/g, " "));
  if (!match) return null;
  const cents = Number(match[1].replace(/[ .]/g, "") + (match[2] ?? "").padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : null;
}

/** Formata cêntimos como "1 250,50 Kz". Não depende do idioma instalado no servidor. */
export function formatKz(cents: Cents): string {
  const digits = String(Math.abs(assertCents(cents))).padStart(3, "0");
  const whole = digits.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return `${cents < 0 ? "−" : ""}${whole},${digits.slice(-2)}\u00a0Kz`;
}

/** Percentagem inteira, arredondada para baixo: 99,9% nunca aparece como 100%. */
export function percent(part: Cents, total: Cents): number {
  if (total <= 0) return 0;
  return Number((BigInt(assertCents(part)) * BigInt(100)) / BigInt(assertCents(total)));
}
