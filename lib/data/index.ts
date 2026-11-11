import "server-only";
import type { Address } from "viem";
import { getDataMode } from "@/config/mode";
import type { SourceId, SourceValues } from "./assemble";
import { mockSource } from "./mock";

const CACHE_MS = 30_000;
const MAX_ENTRIES = 1_500;

const cache = new Map<string, { at: number; value: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

/** Sample-mode delays, so the search sequence can be seen without live data. */
const MOCK_DELAY_MS: Record<SourceId, number> = { dust: 450, revenue: 900, merkl: 1400 };

async function readLive<K extends SourceId>(address: Address, source: K): Promise<SourceValues[K]> {
  if (source === "merkl") {
    const { readMerklRewards } = await import("./merkl");
    return (await readMerklRewards(address)) as SourceValues[K];
  }
  const { readDustRewards, readRevenueRewards } = await import("./neverland");
  return (source === "dust" ? await readDustRewards(address) : await readRevenueRewards(address)) as SourceValues[K];
}

/**
 * One source's rewards for one address. Each source is fetched separately so the page can show
 * real progress. Repeat lookups within 30 seconds reuse the last answer; failures are never cached.
 */
export async function getSource<K extends SourceId>(address: Address, source: K): Promise<SourceValues[K]> {
  if (getDataMode() === "mock") {
    await new Promise((r) => setTimeout(r, MOCK_DELAY_MS[source]));
    return mockSource(address, source);
  }

  const key = `${address.toLowerCase()}:${source}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value as SourceValues[K];
  const running = inflight.get(key);
  if (running) return running as Promise<SourceValues[K]>;

  const job = readLive(address, source)
    .then((value) => {
      if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value!);
      cache.set(key, { at: Date.now(), value });
      return value;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, job);
  return job;
}
