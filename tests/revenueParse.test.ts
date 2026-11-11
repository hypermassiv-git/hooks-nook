import { describe, expect, it } from "vitest";
import { zeroAddress } from "viem";
import { buildRevenueLines } from "@/lib/data/revenueParse";

const USDC = { address: "0xusdc", symbol: "USDC", decimals: 6, price: 1 };

describe("buildRevenueLines", () => {
  it("lists each lock with earnings and leaves out auto-repay locks", () => {
    const r = buildRevenueLines({
      tokenIds: [1n, 2n, 3n],
      receivers: [zeroAddress, "0x00000000000000000000000000000000000000aa", zeroAddress],
      tokens: [USDC],
      matrix: [[1_500_000n, 9_000_000n, 0n]],
    });
    expect(r.autoRepayLocks).toBe(1);
    expect(r.lines).toHaveLength(1);
    expect(r.lines[0].label).toBe("veDUST #1");
    expect(r.lines[0].tokens[0].usd).toBeCloseTo(1.5);
  });

  it("handles several reward tokens per lock", () => {
    const DUST = { address: "0xdust", symbol: "DUST", decimals: 18, price: null };
    const r = buildRevenueLines({
      tokenIds: [7n],
      receivers: [zeroAddress],
      tokens: [USDC, DUST],
      matrix: [[2_000_000n], [10n ** 18n]],
    });
    expect(r.lines[0].tokens.map((t) => t.symbol)).toEqual(["USDC", "DUST"]);
    expect(r.lines[0].tokens[1].usd).toBeNull();
  });
});
