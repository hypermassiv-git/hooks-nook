import { describe, expect, it } from "vitest";
import { getAddress } from "viem";
import { readDustRewards, readRevenueRewards } from "@/lib/data/neverland";
import { readMerklRewards } from "@/lib/data/merkl";

// Public Tides winners from the Neverland leaderboard, so they're known Neverland users.
const ADDRESSES = [
  "0xab7ba98987fec6d4931fb03f51ba24ad2539f68a",
  "0x58b313ffed04f24e2aae602f7e928081a170ebbc",
  "0xbf05d66af6643fc24b8e3c30076908460e91fe51",
].map((a) => getAddress(a));

describe("live reads", () => {
  for (const address of ADDRESSES) {
    it(`reads every source for ${address}`, async () => {
      const [dust, revenue, merkl] = await Promise.all([
        readDustRewards(address),
        readRevenueRewards(address),
        readMerklRewards(address),
      ]);
      console.log(JSON.stringify({ address, dust, revenue, merkl }, null, 1));
      expect(Array.isArray(dust)).toBe(true);
      expect(revenue.lockCount).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(merkl.lp.lines)).toBe(true);
    });
  }
});
