/** Shapes shared by the API route and the page. Amounts travel as strings so bigints survive JSON. */

export interface TokenAmount {
  symbol: string;
  address: string;
  decimals: number;
  /** Raw on-chain amount as a decimal string. */
  raw: string;
  /** Human amount (raw / 10^decimals). */
  amount: number;
  /** Dollar value, or null when no price is known. */
  usd: number | null;
}

export interface RewardLine {
  /** What this line is, e.g. "veDUST #123" or "nUSDC". */
  label: string;
  /** Optional second line, e.g. which pools it came from. */
  detail?: string;
  tokens: TokenAmount[];
}

/** One way to claim DUST, with what you keep and what the claim fee takes. Quoted by the contract. */
export interface DustOption {
  id: "infinite" | "now";
  label: string;
  net: TokenAmount;
  fee: TokenAmount;
}

export type SectionId = "dust" | "revenue" | "lp" | "merkl";

export interface RewardSection {
  id: SectionId;
  status: "ok" | "error";
  /** Friendly error when status is "error". */
  error?: string;
  /** Claimable now. */
  lines: RewardLine[];
  /** Earned but not claimable yet (Merkl updates its claim list every few hours). */
  pending: TokenAmount[];
  /** Short notes shown under the card, e.g. locks that auto-repay a loan. */
  notes: string[];
  totalUsd: number;
  claimUrl: string;
  /** DUST only: what each claim route keeps. Empty when the quote couldn't be read. */
  dustOptions?: DustOption[];
}

export interface RewardsResponse {
  address: string;
  mode: "live" | "mock";
  updatedAt: string;
  totalUsd: number;
  sections: RewardSection[];
}
