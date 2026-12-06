/**
 * The centre's card that parents transfer the monthly fee to (env PAYMENT_CARD, PAYMENT_CARD_HOLDER).
 * Without PAYMENT_CARD nothing about cards is shown anywhere.
 */
export function paymentCard(): { number: string; digits: string; holder: string } | null {
  const digits = (process.env.PAYMENT_CARD ?? "").replace(/\D/g, "");
  if (digits.length < 16) return null;
  return {
    digits,
    number: digits.replace(/(\d{4})(?=\d)/g, "$1 "),
    holder: (process.env.PAYMENT_CARD_HOLDER ?? "").trim(),
  };
}
