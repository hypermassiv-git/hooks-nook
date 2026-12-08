/** Beginner-friendly number formatting. */

export function usd(amount: number, digits = 0): string {
  // A true minus sign (U+2212), and no "−$0" for tiny negatives that round to zero.
  const sign = amount < 0 && Math.abs(amount) >= 0.5 * 10 ** -digits ? "\u2212" : "";
  return `${sign}$${Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

/** Token amounts: enough digits to be useful without a wall of decimals. */
export function tokenAmount(amount: number): string {
  if (amount === 0) return "0";
  if (amount < 0.0001) return "<0.0001";
  const digits = amount < 1 ? 4 : amount < 1000 ? 2 : 0;
  return amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: digits });
}

/** Dollar values with cents, and "<$0.01" for dust-sized amounts. */
export function usdCents(amount: number): string {
  if (amount > 0 && amount < 0.01) return "<$0.01";
  return usd(amount, 2);
}

/** Dollar amounts, shared with Mermaid Maths: cents under $100 (dropped when they're .00), whole dollars above. */
export function money(amount: number): string {
  const whole = Math.abs(Math.round(amount * 100)) % 100 === 0;
  if (Math.abs(amount) < 100 && whole && Math.abs(amount) >= 1) return usd(amount, 0);
  if (Math.abs(amount) < 100) return (amount < 0 ? "\u2212" : "") + usdCents(Math.abs(amount));
  return usd(amount);
}

export function shortAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
