import { describe, expect, it } from "vitest";
import { splitMerklRewards } from "@/lib/data/merklParse";

const LP = "ERC20_0x86dBF00485871C901C5129bD525348Db96c2eB2d";
const OTHER = "Aave_Supply_0xf5A4D774aFFD6f22B6fE76ce20BB9312F23C8784";
const nUSDC = { address: "0x3864", symbol: "nUSDC", decimals: 6, price: 1 };

function payload(rewards: unknown[], chainId = 143) {
  return [{ chain: { id: chainId }, rewards }];
}

describe("splitMerklRewards", () => {
  it("puts LP pool campaigns under LP and the rest under other", () => {
    const r = splitMerklRewards(
      payload([
        {
          amount: "5000000",
          claimed: "1000000",
          pending: "300000",
          token: nUSDC,
          breakdowns: [
            { reason: LP, amount: "3000000", claimed: "1000000", pending: "100000" },
            { reason: OTHER, amount: "2000000", claimed: "0", pending: "200000" },
          ],
        },
      ]),
      143,
    );
    expect(r.lp.lines[0].tokens[0].raw).toBe("2000000");
    expect(r.lp.lines[0].detail).toBe("From Uniswap V2 USDC/DUST");
    expect(r.other.lines[0].tokens[0].raw).toBe("2000000");
    expect(r.lp.pending[0].raw).toBe("100000");
    expect(r.other.pending[0].raw).toBe("200000");
    expect(r.sharedSymbols).toEqual(["nUSDC"]);
    expect(r.lp.lines[0].tokens[0].usd).toBeCloseTo(2);
  });

  it("matches pool addresses regardless of letter case", () => {
    const r = splitMerklRewards(
      payload([{ amount: "10", claimed: "0", token: nUSDC, breakdowns: [{ reason: LP.toLowerCase(), amount: "10", claimed: "0" }] }]),
      143,
    );
    expect(r.lp.lines).toHaveLength(1);
    expect(r.other.lines).toHaveLength(0);
  });

  it("never goes negative when claimed is above amount", () => {
    const r = splitMerklRewards(payload([{ amount: "5", claimed: "9", pending: "0", token: nUSDC, breakdowns: [] }]), 143);
    expect(r.lp.lines).toHaveLength(0);
    expect(r.other.lines).toHaveLength(0);
  });

  it("caps the LP share at the token's claimable total", () => {
    const r = splitMerklRewards(
      payload([{ amount: "10", claimed: "6", token: nUSDC, breakdowns: [{ reason: LP, amount: "10", claimed: "0" }] }]),
      143,
    );
    expect(r.lp.lines[0].tokens[0].raw).toBe("4");
    expect(r.other.lines).toHaveLength(0);
  });

  it("keeps tokens without a price, with no dollar value", () => {
    const r = splitMerklRewards(
      payload([{ amount: "1000000000000000000", claimed: "0", token: { address: "0xp", symbol: "shMON Points", decimals: 18 } }]),
      143,
    );
    expect(r.other.lines[0].tokens[0].usd).toBeNull();
    expect(r.other.lines[0].tokens[0].amount).toBe(1);
  });

  it("ignores other chains and malformed payloads", () => {
    expect(splitMerklRewards(payload([{ amount: "1", claimed: "0", token: nUSDC }], 1), 143).other.lines).toHaveLength(0);
    expect(splitMerklRewards({ error: "nope" }, 143).other.lines).toHaveLength(0);
    expect(splitMerklRewards(payload([{ amount: "abc", claimed: "0", token: nUSDC }]), 143).other.lines).toHaveLength(0);
  });
});

describe("DUST from Merkl", () => {
  it("drops the dollar value even when Merkl sends a price", () => {
    const r = splitMerklRewards(
      [{ chain: { id: 143 }, rewards: [{ amount: "1000000000000000000", claimed: "0", token: { address: "0xad96c3dffcd6374294e2573a7fbba96097cc8d7c", symbol: "DUST", decimals: 18, price: 0.0145 } }] }],
      143,
    );
    expect(r.other.lines[0].tokens[0].usd).toBeNull();
  });
});
