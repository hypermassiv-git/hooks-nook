import { parseAbi } from "viem";

/** View-only ABI fragments. Hook's Nook never builds or sends transactions. */
export const uiProviderAbi = parseAbi([
  "function getUserEmissions(address user) view returns (address[] rewardTokens, uint256[] totalRewards, bool resolved, uint256 asOfBlock, uint256 asOfTimestamp)",
]);

export const dustLockAbi = parseAbi([
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerToNFTokenIdList(address owner, uint256 index) view returns (uint256)",
]);

export const revenueRewardAbi = parseAbi([
  "function getRewardTokens() view returns (address[] tokens)",
  "function tokenRewardReceiver(uint256 tokenId) view returns (address)",
  "function earnedRewardsAll(address[] tokens, uint256[] tokenIds) view returns (uint256[][] matrix, uint256[] totals)",
]);

export const rewardsControllerAbi = parseAbi([
  "function getTransferStrategy(address reward) view returns (address)",
]);

export const transferStrategyAbi = parseAbi([
  "function previewClaim(uint256 amount, uint256 lockTime, uint256 tokenId) view returns (uint256 penaltyAmount, uint256 netAmount)",
]);

export const erc20Abi = parseAbi([
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
]);

export const uniV2PairAbi = parseAbi([
  "function getReserves() view returns (uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast)",
  "function token0() view returns (address)",
  "function token1() view returns (address)",
]);
