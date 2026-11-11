/** Beginner-friendly number formatting. */

export function pct(rate: number, digits = 1): string {
  return `${(rate * 100).toFixed(digits)}%`;
}

export function usd(amount: number, digits = 0): string {
  // Avoid "-$0" for tiny negatives that round to zero.
  const sign = amount < 0 && Math.abs(amount) >= 0.5 * 10 ** -digits ? "-" : "";
  return `${sign}$${Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

export function signedUsd(amount: number): string {
  return amount >= 0 ? `+${usd(amount)}` : usd(amount);
}

export function listJoin(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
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

export function shortAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
