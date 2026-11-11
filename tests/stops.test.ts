import { describe, expect, it } from "vitest";
import { mockRewards } from "@/lib/data/mock";
import { buildStops } from "@/lib/stops";

describe("buildStops", () => {
  it("shows one card per reward type with something to claim, in a fixed order", () => {
    const stops = buildStops(mockRewards("0x58B313fFeD04F24e2aAE602f7e928081A170EbBC").sections);
    expect(stops.map((s) => s.id)).toEqual(["dust", "revenue", "lp", "merkl"]);
    expect(stops[0].cta).toBe("Claim");
  });

  it("keeps a failed source so its retry shows", () => {
    const stops = buildStops(mockRewards("0x000000000000000000000000000000000000dead").sections);
    expect(stops.find((s) => s.id === "revenue")!.section.status).toBe("error");
  });

  it("shows no cards when nothing is claimable", () => {
    expect(buildStops(mockRewards("0x0000000000000000000000000000000000000000").sections)).toHaveLength(0);
  });
});

describe("opened cards", () => {
  it("keeps an opened card on screen after its rewards are gone", () => {
    const sections = mockRewards("0x0000000000000000000000000000000000000000").sections;
    expect(buildStops(sections, new Set(["merkl"])).map((s) => s.id)).toEqual(["merkl"]);
  });
});
