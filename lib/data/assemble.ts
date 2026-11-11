import { CLAIM_LINKS } from "@/config/links";
import { linesUsd, sumUsd } from "./amounts";
import type { MerklSplit } from "./merklParse";
import type { DustOption, RewardLine, RewardSection, RewardsResponse } from "./types";

/** The three places rewards are read from. Merkl covers both LP rewards and other Merkl rewards. */
export const SOURCE_IDS = ["dust", "revenue", "merkl"] as const;
export type SourceId = (typeof SOURCE_IDS)[number];

export interface SourceValues {
  dust: { lines: RewardLine[]; options: DustOption[] };
  revenue: { lines: RewardLine[]; autoRepayLocks: number; lockCount: number };
  merkl: MerklSplit;
}

export type SourceResults = { [K in SourceId]: PromiseSettledResult<SourceValues[K]> };

export function isSourceId(value: unknown): value is SourceId {
  return typeof value === "string" && (SOURCE_IDS as readonly string[]).includes(value);
}

const FRIENDLY_ERROR = "We couldn't load this right now. Try again in a minute.";

function section(
  id: RewardSection["id"],
  claimUrl: string,
  data: { lines: RewardLine[]; pending?: RewardSection["pending"]; notes?: string[] } | null,
): RewardSection {
  if (!data) {
    return { id, status: "error", error: FRIENDLY_ERROR, lines: [], pending: [], notes: [], totalUsd: 0, claimUrl };
  }
  return {
    id,
    status: "ok",
    lines: data.lines,
    pending: data.pending ?? [],
    notes: data.notes ?? [],
    totalUsd: linesUsd(data.lines),
    claimUrl,
  };
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

/**
 * Builds the response from each source's outcome. A source that failed becomes an error card on
 * its own, so one outage never hides the rewards the other sources did find.
 */
export function assembleRewards(
  address: string,
  mode: RewardsResponse["mode"],
  r: SourceResults,
  now = new Date(),
): RewardsResponse {
  const dust = section("dust", CLAIM_LINKS.dust, r.dust.status === "fulfilled" ? { lines: r.dust.value.lines } : null);
  if (r.dust.status === "fulfilled") {
    dust.dustOptions = r.dust.value.options;
    // DUST never counts toward the dollar total, so the page doesn't frame it as cash to sell.
    dust.totalUsd = 0;
  }

  let revenue: RewardSection;
  if (r.revenue.status === "fulfilled") {
    const { lines, autoRepayLocks } = r.revenue.value;
    const notes = autoRepayLocks
      ? [`${plural(autoRepayLocks, "lock pays", "locks pay")} its revenue into a loan automatically, so ${autoRepayLocks === 1 ? "it isn't" : "they aren't"} counted here.`]
      : [];
    revenue = section("revenue", CLAIM_LINKS.revenue, { lines, notes });
  } else {
    revenue = section("revenue", CLAIM_LINKS.revenue, null);
  }

  let lp: RewardSection;
  let merkl: RewardSection;
  if (r.merkl.status === "fulfilled") {
    const m = r.merkl.value;
    const shared = m.sharedSymbols.length
      ? [`Merkl pays each token in one claim, so claiming ${m.sharedSymbols.join(", ")} on either page collects all of it.`]
      : [];
    lp = section("lp", CLAIM_LINKS.lp, { lines: m.lp.lines, pending: m.lp.pending, notes: shared });
    merkl = section("merkl", CLAIM_LINKS.merkl(address), { lines: m.other.lines, pending: m.other.pending, notes: shared });
  } else {
    lp = section("lp", CLAIM_LINKS.lp, null);
    merkl = section("merkl", CLAIM_LINKS.merkl(address), null);
  }

  const sections = [dust, revenue, lp, merkl];
  return {
    address,
    mode,
    updatedAt: now.toISOString(),
    totalUsd: sections.reduce((s, x) => s + x.totalUsd, 0),
    sections,
  };
}

export { sumUsd };
