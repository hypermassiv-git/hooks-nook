import { describe, expect, it } from "vitest";
import { isWalletAddress } from "@/components/AddressForm";
import { money, shortAddress, tokenAmount, usdCents } from "@/lib/format";
import { unclaimed, toBigInt } from "@/lib/data/amounts";

describe("formatting", () => {
  it("formats token amounts by size", () => {
    expect(tokenAmount(0)).toBe("0");
    expect(tokenAmount(0.00001)).toBe("<0.0001");
    expect(tokenAmount(0.324325)).toBe("0.3243");
    expect(tokenAmount(7.064043)).toBe("7.06");
    expect(tokenAmount(56537.65)).toBe("56,538");
  });
  it("formats dollars with cents", () => {
    expect(usdCents(0.004)).toBe("<$0.01");
    expect(usdCents(0)).toBe("$0.00");
    expect(usdCents(1234.5)).toBe("$1,234.50");
  });
  it("shortens addresses without a middle dot", () => {
    expect(shortAddress("0x58B313fFeD04F24e2aAE602f7e928081A170EbBC")).toBe("0x58B3…EbBC");
  });
});

describe("address and amount checks", () => {
  it("accepts only 0x plus 40 hex characters", () => {
    expect(isWalletAddress(" 0x58B313fFeD04F24e2aAE602f7e928081A170EbBC ")).toBe(true);
    expect(isWalletAddress("0x58B313")).toBe(false);
    expect(isWalletAddress("hello.nad")).toBe(false);
  });
  it("never returns a negative unclaimed amount", () => {
    expect(unclaimed(5n, 9n)).toBe(0n);
    expect(unclaimed(9n, 5n)).toBe(4n);
  });
  it("treats junk API numbers as zero", () => {
    expect(toBigInt("12")).toBe(12n);
    expect(toBigInt("1e18")).toBe(0n);
    expect(toBigInt(null)).toBe(0n);
  });
});

describe("money", () => {
  it("shows cents under $100 and whole dollars above, like Mermaid Maths", () => {
    expect(money(12.5)).toBe("$12.50");
    expect(money(5)).toBe("$5");
    expect(money(0.004)).toBe("<$0.01");
    expect(money(1234.5)).toBe("$1,235");
  });
});

describe("negative amounts", () => {
  it("use a true minus sign, never a hyphen", () => {
    expect(money(-12.5)).toBe("−$12.50");
    expect(money(-1234)).toBe("−$1,234");
    expect(money(-0.2)).not.toContain("-");
  });
});
