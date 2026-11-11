/**
 * Every place Hook's Nook sends people. These are the only outbound claim links in the app,
 * so a reviewer can check them in one spot.
 */
export const NEVERLAND_APP = "https://app.neverland.money";

export const CLAIM_LINKS = {
  dust: `${NEVERLAND_APP}/rewards`,
  revenue: `${NEVERLAND_APP}/rewards`,
  lp: `${NEVERLAND_APP}/lp-rewards`,
  merkl: (address: string) => `https://app.merkl.xyz/users/${address}`,
};

export const EXPLORER_ADDRESS = (address: string) => `https://monadscan.com/address/${address}`;
