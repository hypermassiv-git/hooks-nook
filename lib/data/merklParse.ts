import { CONTRACTS, NEVERLAND_LP_POOLS } from "@/config/chain";
import { toBigInt, toTokenAmount, unclaimed } from "./amounts";
import type { RewardLine, TokenAmount } from "./types";

/** The parts of Merkl's `/users/{address}/rewards` response that Hook's Nook reads. */
export interface MerklBreakdown {
  reason?: string;
  amount?: string;
  claimed?: string;
  pending?: string;
}
export interface MerklReward {
  amount?: string;
  claimed?: string;
  pending?: string;
  token?: { address?: string; symbol?: string; decimals?: number; price?: number | null };
  breakdowns?: MerklBreakdown[];
}
export interface MerklChainEntry {
  chain?: { id?: number };
  rewards?: MerklReward[];
}

export interface MerklSplit {
  lp: { lines: RewardLine[]; pending: TokenAmount[] };
  other: { lines: RewardLine[]; pending: TokenAmount[] };
  /** Tokens that show up in both groups. One Merkl claim collects the whole token. */
  sharedSymbols: string[];
}

function lpPoolsIn(reason: string | undefined): string[] {
  if (!reason) return [];
  const r = reason.toLowerCase();
  return NEVERLAND_LP_POOLS.filter((p) => r.includes(p.address.toLowerCase())).map((p) => p.name);
}

/**
 * Splits a Merkl rewards payload into Neverland LP rewards and everything else on the chain.
 * Merkl reports one total per token plus a breakdown per campaign, so the LP share is the sum of
 * the breakdowns that point at a Neverland LP pool, capped at the token's total.
 */
export function splitMerklRewards(payload: unknown, chainId: number): MerklSplit {
  const result: MerklSplit = {
    lp: { lines: [], pending: [] },
    other: { lines: [], pending: [] },
    sharedSymbols: [],
  };
  if (!Array.isArray(payload)) return result;
  const entry = (payload as MerklChainEntry[]).find((e) => e?.chain?.id === chainId);

  for (const reward of entry?.rewards ?? []) {
    const token = reward.token;
    if (!token?.address || typeof token.decimals !== "number") continue;
    const meta = {
      decimals: token.decimals,
      symbol: token.symbol ?? "Token",
      address: token.address,
      // DUST never gets a dollar value on this page, wherever it's paid from.
      price: token.address.toLowerCase() === CONTRACTS.dustToken.toLowerCase() ? null : token.price,
    };

    const claimable = unclaimed(toBigInt(reward.amount), toBigInt(reward.claimed));
    const pending = toBigInt(reward.pending);

    let lpClaimable = 0n;
    let lpPending = 0n;
    const pools = new Set<string>();
    for (const b of reward.breakdowns ?? []) {
      const matched = lpPoolsIn(b.reason);
      if (!matched.length) continue;
      matched.forEach((m) => pools.add(m));
      lpClaimable += unclaimed(toBigInt(b.amount), toBigInt(b.claimed));
      lpPending += toBigInt(b.pending);
    }
    if (lpClaimable > claimable) lpClaimable = claimable;
    if (lpPending > pending) lpPending = pending;
    const otherClaimable = claimable - lpClaimable;
    const otherPending = pending - lpPending;

    if (lpClaimable > 0n) {
      result.lp.lines.push({
        label: meta.symbol,
        detail: pools.size ? `From ${[...pools].join(" and ")}` : undefined,
        tokens: [toTokenAmount({ ...meta, raw: lpClaimable })],
      });
    }
    if (lpPending > 0n) result.lp.pending.push(toTokenAmount({ ...meta, raw: lpPending }));
    if (otherClaimable > 0n) {
      result.other.lines.push({ label: meta.symbol, tokens: [toTokenAmount({ ...meta, raw: otherClaimable })] });
    }
    if (otherPending > 0n) result.other.pending.push(toTokenAmount({ ...meta, raw: otherPending }));
    if (lpClaimable > 0n && otherClaimable > 0n) result.sharedSymbols.push(meta.symbol);
  }

  const byUsd = (a: RewardLine, b: RewardLine) => (b.tokens[0]?.usd ?? -1) - (a.tokens[0]?.usd ?? -1);
  result.lp.lines.sort(byUsd);
  result.other.lines.sort(byUsd);
  return result;
}
