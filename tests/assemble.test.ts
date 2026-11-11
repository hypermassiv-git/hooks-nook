import { describe, expect, it } from "vitest";
import { assembleRewards } from "@/lib/data/assemble";
import { toTokenAmount } from "@/lib/data/amounts";
import { mockRewards } from "@/lib/data/mock";

const USDC = { address: "0xusdc", symbol: "USDC", decimals: 6, price: 1 };
const ADDR = "0x58B313fFeD04F24e2aAE602f7e928081A170EbBC";

describe("assembleRewards", () => {
  it("keeps working sources when one fails", () => {
    const r = assembleRewards(ADDR, "live", {
      dust: { status: "rejected", reason: new Error("rpc down") },
      revenue: {
        status: "fulfilled",
        value: { lines: [{ label: "veDUST #1", tokens: [toTokenAmount({ ...USDC, raw: 2_500_000n })] }], autoRepayLocks: 0, lockCount: 1 },
      },
      merkl: { status: "rejected", reason: new Error("merkl down") },
    });
    const byId = Object.fromEntries(r.sections.map((s) => [s.id, s]));
    expect(byId.dust.status).toBe("error");
    expect(byId.lp.status).toBe("error");
    expect(byId.merkl.status).toBe("error");
    expect(byId.revenue.status).toBe("ok");
    expect(r.totalUsd).toBeCloseTo(2.5);
  });

  it("points every claim link at Neverland or Merkl only", () => {
    const r = mockRewards(ADDR);
    for (const s of r.sections) {
      const host = new URL(s.claimUrl).host;
      expect(["app.neverland.money", "app.merkl.xyz"]).toContain(host);
    }
    expect(r.sections.find((s) => s.id === "merkl")!.claimUrl).toBe(`https://app.merkl.xyz/users/${ADDR}`);
  });

  it("explains auto-repay locks in a note", () => {
    const r = mockRewards(ADDR);
    expect(r.sections.find((s) => s.id === "revenue")!.notes[0]).toMatch(/1 lock pays/);
  });

  it("mock special addresses cover the empty and partial states", () => {
    expect(mockRewards("0x0000000000000000000000000000000000000000").totalUsd).toBe(0);
    expect(mockRewards("0x000000000000000000000000000000000000dead").sections.some((s) => s.status === "error")).toBe(true);
  });
});

describe("DUST framing", () => {
  it("gives DUST no dollar value and lists the lock options, best first", () => {
    const r = mockRewards(ADDR);
    const dust = r.sections.find((s) => s.id === "dust")!;
    expect(dust.totalUsd).toBe(0);
    expect(dust.lines[0].tokens[0].usd).toBeNull();
    expect(dust.dustOptions!.map((o) => o.id)).toEqual(["infinite", "now"]);
    const gross = BigInt(dust.lines[0].tokens[0].raw);
    for (const o of dust.dustOptions!) expect(BigInt(o.net.raw) + BigInt(o.fee.raw)).toBe(gross);
    expect(r.totalUsd).toBeCloseTo(r.sections.filter((s) => s.id !== "dust").reduce((a, s) => a + s.totalUsd, 0));
  });
});

describe("assembling separate source results", () => {
  it("builds the same response from each source as the full sample", async () => {
    const { mockSource } = await import("@/lib/data/mock");
    const separate = assembleRewards(ADDR, "mock", {
      dust: { status: "fulfilled", value: JSON.parse(JSON.stringify(mockSource(ADDR, "dust"))) },
      revenue: { status: "fulfilled", value: JSON.parse(JSON.stringify(mockSource(ADDR, "revenue"))) },
      merkl: { status: "fulfilled", value: JSON.parse(JSON.stringify(mockSource(ADDR, "merkl"))) },
    }, new Date(0));
    const whole = { ...mockRewards(ADDR), updatedAt: new Date(0).toISOString() };
    expect(separate).toEqual(whole);
  });
});
