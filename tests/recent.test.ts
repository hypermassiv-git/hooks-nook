import { describe, expect, it } from "vitest";
import { MAX_RECENT, RECENT_KEY, readRecent, removeRecent, saveRecent, timeAgo } from "@/lib/recent";

function memory(initial?: string) {
  const data = new Map<string, string>(initial === undefined ? [] : [[RECENT_KEY, initial]]);
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}
const addr = (n: number) => `0x${n.toString(16).padStart(40, "0")}`;
const entry = (n: number, at = n) => ({ address: addr(n), totalUsd: n, dust: 0, at });

describe("recent wallets", () => {
  it("puts the latest first and replaces the same wallet whatever the letter case", () => {
    const s = memory();
    saveRecent({ ...entry(10), address: "0xABCDEF0000000000000000000000000000000001" }, s);
    saveRecent(entry(2), s);
    const list = saveRecent({ ...entry(11), address: "0xabcdef0000000000000000000000000000000001" }, s);
    expect(list.map((r) => r.totalUsd)).toEqual([11, 2]);
  });

  it("keeps only the newest few", () => {
    const s = memory();
    for (let i = 1; i <= MAX_RECENT + 2; i++) saveRecent(entry(i), s);
    expect(readRecent(s)).toHaveLength(MAX_RECENT);
    expect(readRecent(s)[0].totalUsd).toBe(MAX_RECENT + 2);
  });

  it("forgets a wallet", () => {
    const s = memory();
    saveRecent(entry(1), s);
    saveRecent(entry(2), s);
    expect(removeRecent(addr(1), s).map((r) => r.address)).toEqual([addr(2)]);
  });

  it("ignores broken or tampered storage", () => {
    expect(readRecent(memory("{not json"))).toEqual([]);
    expect(readRecent(memory(JSON.stringify([{ address: "nope", totalUsd: 1, dust: 0, at: 1 }, entry(3)])))).toEqual([entry(3)]);
    expect(readRecent(null)).toEqual([]);
  });

  it("describes how long ago, in plain words", () => {
    const now = 1_000_000_000;
    expect(timeAgo(now - 5_000, now)).toBe("just now");
    expect(timeAgo(now - 60_000, now)).toBe("1 minute ago");
    expect(timeAgo(now - 3 * 3_600_000, now)).toBe("3 hours ago");
    expect(timeAgo(now - 2 * 86_400_000, now)).toBe("2 days ago");
  });
});
