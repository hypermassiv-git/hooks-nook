import { TokenIcon } from "@/components/TokenIcon";
import { tokenAmount, usdCents } from "@/lib/format";
import type { TokenAmount } from "@/lib/data/types";

const KNOWN = ["usdc", "wmon", "mon", "dust", "ausd", "usdt0", "shmon", "smon", "gmon", "weth", "wbtc", "syzusd", "earnausd"];

/** The Neverland app's icons, reused for wrapped versions (nUSDC, nWMON) of the same token. */
function iconKey(symbol: string): string {
  const s = symbol.toLowerCase();
  if (KNOWN.includes(s)) return s;
  const unwrapped = s.replace(/^(wn|n|c)/, "");
  return KNOWN.includes(unwrapped) ? unwrapped : s;
}

/** DUST is shown without a dollar value on purpose, so it isn't flagged as missing a price. */
export function isDust(t: TokenAmount): boolean {
  return t.symbol.toUpperCase() === "DUST";
}

export function TokenRow({ t, label }: { t: TokenAmount; label?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="flex min-w-0 items-center gap-2.5">
        <TokenIcon symbol={iconKey(t.symbol)} size={22} />
        <span className="min-w-0">
          <span className="block truncate tabular-nums">
            {tokenAmount(t.amount)} <span className="text-ink-secondary">{t.symbol}</span>
          </span>
          {label && <span className="block truncate text-xs text-ink-muted">{label}</span>}
        </span>
      </span>
      <span className="shrink-0 tabular-nums text-ink-secondary">{t.usd !== null ? usdCents(t.usd) : isDust(t) ? "" : "No price"}</span>
    </div>
  );
}

export function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
    </svg>
  );
}

export function CheckIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m5 12 4.5 4.5L19 7" />
    </svg>
  );
}
