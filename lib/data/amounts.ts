import { formatUnits } from "viem";
import type { RewardLine, TokenAmount } from "./types";

export function toTokenAmount(args: {
  raw: bigint;
  decimals: number;
  symbol: string;
  address: string;
  price: number | null | undefined;
}): TokenAmount {
  const amount = Number(formatUnits(args.raw, args.decimals));
  const price = typeof args.price === "number" && Number.isFinite(args.price) ? args.price : null;
  return {
    symbol: args.symbol,
    address: args.address,
    decimals: args.decimals,
    raw: args.raw.toString(),
    amount,
    usd: price === null ? null : amount * price,
  };
}

export function sumUsd(tokens: TokenAmount[]): number {
  return tokens.reduce((sum, t) => sum + (t.usd ?? 0), 0);
}

export function linesUsd(lines: RewardLine[]): number {
  return lines.reduce((sum, l) => sum + sumUsd(l.tokens), 0);
}

/** Never negative: a claimed figure above the earned one means nothing is left. */
export function unclaimed(amount: bigint, claimed: bigint): bigint {
  return amount > claimed ? amount - claimed : 0n;
}

/** Parses a decimal string from an API, treating junk as zero. */
export function toBigInt(value: unknown): bigint {
  if (typeof value === "bigint") return value;
  if (typeof value === "number" && Number.isInteger(value)) return BigInt(value);
  if (typeof value === "string" && /^\d+$/.test(value)) return BigInt(value);
  return 0n;
}
