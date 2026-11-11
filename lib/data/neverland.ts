/** Live reads of Neverland's own reward contracts on Monad. View calls only. */
import "server-only";
import { type Address, createPublicClient, fallback, http, maxUint256, type PublicClient, webSocket } from "viem";
import { monad } from "viem/chains";
import { CONTRACTS, getRpcUrl, MAX_LOCKS } from "@/config/chain";
import { dustLockAbi, erc20Abi, revenueRewardAbi, rewardsControllerAbi, transferStrategyAbi, uiProviderAbi, uniV2PairAbi } from "./abis";
import { toTokenAmount } from "./amounts";
import { buildRevenueLines, type TokenMeta } from "./revenueParse";
import type { DustOption, RewardLine } from "./types";

type Client = PublicClient;

let client: Client | null = null;

function getClient(): Client {
  if (client) return client;
  // Your RPC first, Monad's public RPC as a backup if it's down or times out.
  const url = getRpcUrl();
  const backup = http(undefined, { timeout: 10_000 });
  const transport = url
    ? fallback([url.startsWith("ws") ? webSocket(url, { timeout: 10_000 }) : http(url, { timeout: 10_000 }), backup])
    : backup;
  client = createPublicClient({ chain: monad, transport, batch: { multicall: true } }) as Client;
  return client;
}

const STABLES = new Set(["usdc", "usdt", "usdt0", "ausd", "nusdc"]);

async function readDustPrice(c: Client): Promise<number | null> {
  try {
    const pair = CONTRACTS.dustUsdcPair;
    const [reserves, token0, token1] = await c.multicall({
      allowFailure: false,
      contracts: [
        { address: pair, abi: uniV2PairAbi, functionName: "getReserves" },
        { address: pair, abi: uniV2PairAbi, functionName: "token0" },
        { address: pair, abi: uniV2PairAbi, functionName: "token1" },
      ],
    });
    const [d0, d1] = await c.multicall({
      allowFailure: false,
      contracts: [
        { address: token0, abi: erc20Abi, functionName: "decimals" },
        { address: token1, abi: erc20Abi, functionName: "decimals" },
      ],
    });
    const dustIs0 = token0.toLowerCase() === CONTRACTS.dustToken.toLowerCase();
    const dustReserve = Number(dustIs0 ? reserves[0] : reserves[1]) / 10 ** (dustIs0 ? d0 : d1);
    const usdcReserve = Number(dustIs0 ? reserves[1] : reserves[0]) / 10 ** (dustIs0 ? d1 : d0);
    return dustReserve > 0 ? usdcReserve / dustReserve : null;
  } catch (err) {
    console.error("[neverland] DUST price read failed:", err);
    return null;
  }
}

async function readTokenMeta(c: Client, tokens: readonly Address[], dustPrice: number | null): Promise<TokenMeta[]> {
  if (!tokens.length) return [];
  const results = await c.multicall({
    allowFailure: false,
    contracts: tokens.flatMap((address) => [
      { address, abi: erc20Abi, functionName: "symbol" } as const,
      { address, abi: erc20Abi, functionName: "decimals" } as const,
    ]),
  });
  return tokens.map((address, i) => {
    const symbol = String(results[i * 2]);
    const decimals = Number(results[i * 2 + 1]);
    const isDust = address.toLowerCase() === CONTRACTS.dustToken.toLowerCase();
    const price = isDust ? dustPrice : STABLES.has(symbol.toLowerCase()) ? 1 : null;
    return { address, symbol, decimals, price };
  });
}

let priceCache: { at: number; price: number | null } | null = null;

async function getDustPrice(c: Client): Promise<number | null> {
  if (priceCache && Date.now() - priceCache.at < 60_000) return priceCache.price;
  const price = await readDustPrice(c);
  if (price !== null) priceCache = { at: Date.now(), price };
  return price;
}

/** Claim routes shown to people, best first. Lock times go to the contract as seconds. */
const DUST_ROUTES: { id: DustOption["id"]; label: string; lockTime: bigint }[] = [
  { id: "infinite", label: "Lock with no end date", lockTime: maxUint256 },
  { id: "now", label: "Claim now, no lock", lockTime: 0n },
];

/**
 * Asks the claim contract what each route keeps for this amount. A route the contract rejects
 * is left out; if the quote can't be read at all, the list comes back empty.
 */
async function readDustOptions(c: Client, gross: bigint, dust: { address: string; decimals: number; symbol: string }): Promise<DustOption[]> {
  try {
    const strategy = await c.readContract({
      address: CONTRACTS.rewardsController,
      abi: rewardsControllerAbi,
      functionName: "getTransferStrategy",
      args: [CONTRACTS.dustToken],
    });
    const quotes = await c.multicall({
      allowFailure: true,
      contracts: DUST_ROUTES.map((r) => ({
        address: strategy,
        abi: transferStrategyAbi,
        functionName: "previewClaim",
        args: [gross, r.lockTime, 0n],
      }) as const),
    });
    return DUST_ROUTES.flatMap((r, i) => {
      const q = quotes[i];
      if (q.status !== "success") return [];
      const [fee, net] = q.result;
      const meta = { ...dust, price: null };
      return [{ id: r.id, label: r.label, net: toTokenAmount({ ...meta, raw: net }), fee: toTokenAmount({ ...meta, raw: fee }) }];
    });
  } catch (err) {
    console.error("[neverland] DUST claim quote failed:", err);
    return [];
  }
}

/**
 * DUST emissions from lending and borrowing on Neverland, before any claim fee. DUST carries no
 * dollar value here on purpose: the page is built to encourage locking rather than selling.
 */
export async function readDustRewards(user: Address): Promise<{ lines: RewardLine[]; options: DustOption[] }> {
  const c = getClient();
  const [rewardTokens, totals] = await c.readContract({
    address: CONTRACTS.uiProvider,
    abi: uiProviderAbi,
    functionName: "getUserEmissions",
    args: [user],
  });
  const metas = await readTokenMeta(c, rewardTokens, null);
  const tokens = metas
    .map((m, i) => ({ m, raw: totals[i] ?? 0n }))
    .filter(({ raw }) => raw > 0n)
    .map(({ m, raw }) => toTokenAmount({ ...m, price: null, raw }));
  if (!tokens.length) return { lines: [], options: [] };

  const dust = tokens.find((t) => t.address.toLowerCase() === CONTRACTS.dustToken.toLowerCase());
  const options = dust ? await readDustOptions(c, BigInt(dust.raw), dust) : [];
  return { lines: [{ label: "From lending and borrowing", tokens }], options };
}

/** USDC revenue share earned by each veDUST lock the address owns. */
export async function readRevenueRewards(user: Address): Promise<{ lines: RewardLine[]; autoRepayLocks: number; lockCount: number }> {
  const c = getClient();
  const count = await c.readContract({ address: CONTRACTS.dustLock, abi: dustLockAbi, functionName: "balanceOf", args: [user] });
  const n = Math.min(Number(count), MAX_LOCKS);
  if (n === 0) return { lines: [], autoRepayLocks: 0, lockCount: 0 };

  const [tokenIds, rewardTokens, dustPrice] = await Promise.all([
    c.multicall({
      allowFailure: false,
      contracts: Array.from({ length: n }, (_, i) => ({
        address: CONTRACTS.dustLock,
        abi: dustLockAbi,
        functionName: "ownerToNFTokenIdList",
        args: [user, BigInt(i)],
      }) as const),
    }),
    c.readContract({ address: CONTRACTS.revenueReward, abi: revenueRewardAbi, functionName: "getRewardTokens" }),
    getDustPrice(c),
  ]);

  const [receivers, metas, earned] = await Promise.all([
    c.multicall({
      allowFailure: false,
      contracts: tokenIds.map((id) => ({
        address: CONTRACTS.revenueReward,
        abi: revenueRewardAbi,
        functionName: "tokenRewardReceiver",
        args: [id],
      }) as const),
    }),
    readTokenMeta(c, rewardTokens, dustPrice),
    // The contract reverts when given several locks at once, so ask one lock per call
    // (batched into a single multicall), the same way the Neverland app does.
    c.multicall({
      allowFailure: false,
      contracts: tokenIds.map((id) => ({
        address: CONTRACTS.revenueReward,
        abi: revenueRewardAbi,
        functionName: "earnedRewardsAll",
        args: [rewardTokens, [id]],
      }) as const),
    }),
  ]);

  // earned[i][0][t][0] is token t earned by lock i. Reshape to matrix[t][i].
  const matrix = rewardTokens.map((_, t) => earned.map(([perToken]) => perToken[t]?.[0] ?? 0n));
  const { lines, autoRepayLocks } = buildRevenueLines({ tokenIds, receivers, tokens: metas, matrix });
  return { lines, autoRepayLocks, lockCount: n };
}
