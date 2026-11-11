import "server-only";
import { CHAIN_ID, MERKL_API } from "@/config/chain";
import { type MerklSplit, splitMerklRewards } from "./merklParse";

/** Everything Merkl owes this address on Monad, split into Neverland LP rewards and the rest. */
export async function readMerklRewards(user: string): Promise<MerklSplit> {
  const url = `${MERKL_API}/users/${user}/rewards?chainId=${CHAIN_ID}&breakdownPage=0`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Merkl API returned ${res.status}`);
  return splitMerklRewards(await res.json(), CHAIN_ID);
}
