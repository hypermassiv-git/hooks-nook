import { zeroAddress } from "viem";
import { toTokenAmount } from "./amounts";
import type { RewardLine } from "./types";

export interface TokenMeta {
  address: string;
  symbol: string;
  decimals: number;
  price: number | null;
}

/**
 * Turns per-lock revenue into card lines. `matrix[t][i]` is token t earned by lock i.
 * Locks with a reward receiver set pay into a loan automatically, so they're counted apart and
 * left out of the claimable lines.
 */
export function buildRevenueLines(args: {
  tokenIds: bigint[];
  receivers: string[];
  tokens: TokenMeta[];
  matrix: readonly (readonly bigint[])[];
}): { lines: RewardLine[]; autoRepayLocks: number } {
  const lines: RewardLine[] = [];
  let autoRepayLocks = 0;
  args.tokenIds.forEach((id, i) => {
    const receiver = args.receivers[i];
    if (receiver && receiver.toLowerCase() !== zeroAddress) {
      autoRepayLocks += 1;
      return;
    }
    const tokens = args.tokens
      .map((t, ti) => ({ t, raw: args.matrix[ti]?.[i] ?? 0n }))
      .filter(({ raw }) => raw > 0n)
      .map(({ t, raw }) => toTokenAmount({ ...t, raw }));
    if (tokens.length) lines.push({ label: `veDUST #${id.toString()}`, tokens });
  });
  return { lines, autoRepayLocks };
}
