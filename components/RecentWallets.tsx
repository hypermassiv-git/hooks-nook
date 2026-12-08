"use client";

import { shortAddress, tokenAmount, usdCents } from "@/lib/format";
import type { RecentWallet } from "@/lib/recent";

/** What was waiting last time this wallet was checked. */
function lastTotal(r: RecentWallet): string | null {
  const parts = [];
  if (r.totalUsd > 0) parts.push(usdCents(r.totalUsd));
  if (r.dust > 0) parts.push(`${tokenAmount(r.dust)} DUST`);
  return parts.length ? parts.join(" + ") : null;
}

/** Wallets checked before on this device, as small chips: one tap to check again. */
export function RecentWallets({
  wallets,
  onPick,
  onRemove,
}: {
  wallets: RecentWallet[];
  onPick: (address: string) => void;
  onRemove: (address: string) => void;
}) {
  if (!wallets.length) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-2" aria-label="Recent wallets">
      <span className="text-xs text-ink-muted">Check again:</span>
      {wallets.map((w) => {
        const total = lastTotal(w);
        return (
          <span key={w.address} className="flex items-center rounded-full bg-white/[0.06] ring-1 ring-white/10">
            <button
              type="button"
              onClick={() => onPick(w.address)}
              className="flex items-center gap-2 rounded-l-full py-1.5 pl-3 pr-1 text-xs transition-colors hover:bg-white/10"
            >
              <span className="font-mono">{shortAddress(w.address)}</span>
              {total && <span className="font-semibold tabular-nums text-reward">{total}</span>}
            </button>
            <button
              type="button"
              onClick={() => onRemove(w.address)}
              aria-label={`Forget ${shortAddress(w.address)} on this device`}
              className="flex size-7 items-center justify-center rounded-r-full text-ink-muted transition-colors hover:bg-white/10 hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                <path d="M7 7l10 10M17 7 7 17" />
              </svg>
            </button>
          </span>
        );
      })}
    </div>
  );
}
