import type { Address } from "viem";

/** Monad mainnet. */
export const CHAIN_ID = 143;

/** Neverland contracts on Monad (from the Neverland app's market config). */
export const CONTRACTS = {
  dustToken: "0xAD96C3dffCD6374294e2573A7fBBA96097CC8d7c",
  dustLock: "0xBB4738D05AD1b3Da57a4881baE62Ce9bb1eEeD6C",
  revenueReward: "0xff20ac10eb808B1e31F5CfCa58D80eDE2Ba71c43",
  uiProvider: "0x74132CE97c02E286d221715B3df6094790A1DEc1",
  rewardsController: "0x57ea245cCbFAb074baBb9d01d1F0c60525E52cec",
  /** DUST/USDC Uniswap V2 pair, used for the DUST price. */
  dustUsdcPair: "0x86dBF00485871C901C5129bD525348Db96c2eB2d",
} as const satisfies Record<string, Address>;

/**
 * Neverland's LP pools with Merkl rewards. A Merkl reward line whose campaign points at one of
 * these is shown under "LP rewards"; everything else on Monad goes under "More Merkl rewards".
 */
export const NEVERLAND_LP_POOLS: { name: string; address: Address }[] = [
  { name: "Balancer USDC/DUST", address: "0x27da8a34579fbc99319af1c1a0f0d51065084576" },
  { name: "Balancer 80DUST/20wnUSDC", address: "0x3df01b4d2f8648be1be53a105d06d0e978a92e6c" },
  { name: "Uniswap V2 USDC/DUST", address: "0x86dBF00485871C901C5129bD525348Db96c2eB2d" },
];

export const MERKL_API = "https://api.merkl.xyz/v4";

/** Most locks one address is read for. Protects the RPC from very large holders. */
export const MAX_LOCKS = 200;

export function getRpcUrl(): string | undefined {
  return process.env.MONAD_RPC_URL || undefined;
}
