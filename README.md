# Hook's Nook

Every Neverland reward waiting for you, in one place. Paste a wallet address to see what you can claim, added up in dollars, with a direct link to the official page for each claim.

Hook's Nook is **read-only**. It never asks you to connect a wallet, sign a message or send a transaction. Claims happen on Neverland or Merkl, in your own wallet.

## What it shows

| Card | Where the number comes from | Claim link |
|---|---|---|
| DUST rewards | `NeverlandUIProvider.getUserEmissions` | app.neverland.money/rewards |
| veDUST revenue | `DustLock` lock list, `RevenueReward.earnedRewardsAll` per lock (locks set to auto-repay a loan are left out) | app.neverland.money/rewards |
| LP rewards | Merkl API, campaigns on Neverland's USDC/DUST pools | app.neverland.money/lp-rewards |
| More Merkl rewards | Merkl API, everything else on Monad | app.merkl.xyz/users/{address} |

Contract addresses live in `config/chain.ts`. Every outbound claim link lives in `config/links.ts`.

## Run it

```bash
npm install
npm run dev
```

With no setup it serves sample data. Addresses ending in `0000` show the empty state and ones ending in `dead` show a source failing. For real data, copy `.env.example` to `.env.local` and set `DATA_MODE=live` (and optionally `MONAD_RPC_URL`).

## Checks

```bash
npm run lint        # type check
npm test            # unit tests
npm run check:live  # reads real addresses on Monad and Merkl
npm run build
```

## Deploy

Vercel, framework Next.js. Set `DATA_MODE=live` and optionally `MONAD_RPC_URL` (server-side only, never `NEXT_PUBLIC_`).

Not affiliated with or endorsed by Neverland or Merkl. Styling follows Wisdom of the Wind, see `docs/STYLE_GUIDE.md`.
