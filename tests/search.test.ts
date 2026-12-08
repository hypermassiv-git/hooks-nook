import { describe, expect, it } from "vitest";
import { foundText } from "@/components/SearchProgress";
import { mockSource } from "@/lib/data/mock";

const ADDR = "0x58B313fFeD04F24e2aAE602f7e928081A170EbBC";
const EMPTY = "0x0000000000000000000000000000000000000000";

describe("search lines", () => {
  it("says what each source found", () => {
    expect(foundText("dust", mockSource(ADDR, "dust"))).toBe("Found 8,454 DUST");
    expect(foundText("revenue", mockSource(ADDR, "revenue"))).toBe("$21.85 in USDC across 3 locks");
    expect(foundText("merkl", mockSource(ADDR, "merkl"))).toMatch(/^\$\d[\d,]*(\.\d\d)? waiting$/);
  });

  it("says plainly when there's nothing", () => {
    expect(foundText("dust", mockSource(EMPTY, "dust"))).toBe("No DUST waiting");
    expect(foundText("revenue", mockSource(EMPTY, "revenue"))).toBe("No veDUST locks found");
    expect(foundText("merkl", mockSource(EMPTY, "merkl"))).toBe("Nothing on Merkl");
  });
});
