import { toTokenAmount } from "./amounts";
import { assembleRewards, type SourceId, type SourceValues } from "./assemble";
import type { MerklSplit } from "./merklParse";
import type { DustOption, RewardsResponse } from "./types";

const DUST = { symbol: "DUST", address: "0xAD96C3dffCD6374294e2573A7fBBA96097CC8d7c", decimals: 18, price: null };
const DUST_GROSS = 8_454_165_632_333_360_683_760n;

/** Shares kept per route, in basis points, as quoted live by the claim contract in November 2026. */
const KEEP_BPS: [DustOption["id"], string, bigint][] = [
  ["infinite", "Lock with no end date", 10_000n],
  ["now", "Claim now, no lock", 5_000n],
];

function mockDust() {
  const options: DustOption[] = KEEP_BPS.map(([id, label, bps]) => {
    const net = (DUST_GROSS * bps) / 10_000n;
    return { id, label, net: toTokenAmount({ ...DUST, raw: net }), fee: toTokenAmount({ ...DUST, raw: DUST_GROSS - net }) };
  });
  return { lines: [{ label: "From lending and borrowing", tokens: [toTokenAmount({ ...DUST, raw: DUST_GROSS })] }], options };
}
const USDC = { symbol: "USDC", address: "0x754704Bc059F8C67012fEd69BC8A327a5aafb603", decimals: 6, price: 1 };
const NUSDC = { symbol: "nUSDC", address: "0x38648958836eA88b368b4ac23b86Ad44B0fe7508", decimals: 6, price: 1 };
const WMON = { symbol: "WMON", address: "0x3bd359C1119dA7Da1D913D1C4D2B7c461115433A", decimals: 18, price: 0.0172 };

const EMPTY_MERKL: MerklSplit = { lp: { lines: [], pending: [] }, other: { lines: [], pending: [] }, sharedSymbols: [] };

/**
 * Sample data for building the page without a chain connection. A few special addresses show the
 * other states: ...0000 (nothing to claim) and ...dead (veDUST revenue fails to load).
 */
export function mockSource<K extends SourceId>(address: string, source: K): SourceValues[K] {
  const a = address.toLowerCase();
  const empty = a.endsWith("0000");
  if (source === "revenue" && a.endsWith("dead")) throw new Error("mock outage");

  const values: SourceValues = {
    dust: empty ? { lines: [], options: [] } : mockDust(),
    revenue: empty
      ? { lines: [], autoRepayLocks: 0, lockCount: 0 }
      : {
          lines: [
            { label: "veDUST #1042", tokens: [toTokenAmount({ ...USDC, raw: 18_734_512n })] },
            { label: "veDUST #2210", tokens: [toTokenAmount({ ...USDC, raw: 3_120_004n })] },
          ],
          autoRepayLocks: 1,
          lockCount: 3,
        },
    merkl: empty
      ? EMPTY_MERKL
      : {
          lp: {
            lines: [
              {
                label: "nUSDC",
                detail: "From Balancer 80DUST/20wnUSDC and Uniswap V2 USDC/DUST",
                tokens: [toTokenAmount({ ...NUSDC, raw: 42_180_000n })],
              },
            ],
            pending: [toTokenAmount({ ...NUSDC, raw: 780_904n })],
          },
          other: {
            lines: [{ label: "WMON", tokens: [toTokenAmount({ ...WMON, raw: 3_707_534_984_099_855_792_915n })] }],
            pending: [],
          },
          sharedSymbols: [],
        },
  };
  return values[source];
}

function settle<K extends SourceId>(address: string, source: K): PromiseSettledResult<SourceValues[K]> {
  try {
    return { status: "fulfilled", value: mockSource(address, source) };
  } catch (reason) {
    return { status: "rejected", reason };
  }
}

/** The full sample response, assembled the same way the browser assembles live results. */
export function mockRewards(address: string): RewardsResponse {
  return assembleRewards(address, "mock", {
    dust: settle(address, "dust"),
    revenue: settle(address, "revenue"),
    merkl: settle(address, "merkl"),
  });
}
