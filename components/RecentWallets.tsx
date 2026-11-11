"use client";

import { shortAddress, tokenAmount, usdCents } from "@/lib/format";
import { type RecentWallet, timeAgo } from "@/lib/recent";

function lastTotal(r: RecentWallet): string {
  if (r.totalUsd <= 0 && r.dust <= 0) return "Nothing waiting";
  const parts = [];
  if (r.totalUsd > 0) parts.push(usdCents(r.totalUsd));
  if (r.dust > 0) parts.push(`${tokenAmount(r.dust)} DUST`);
  return parts.join(" + ");
}

/**
 * Wallets checked before on this device, so checking again is one tap with no pasting. Shows what
 * was waiting last time. Only appears for returning visitors.
 */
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
    <section className="rise mx-auto mt-6 w-full max-w-3xl" style={{ "--d": "360ms" } as React.CSSProperties} aria-label="Recent wallets">
      <p className="label px-1">Check again</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
        {wallets.map((w) => (
          <li key={w.address} className="relative">
            <button
              type="button"
              onClick={() => onPick(w.address)}
              className="flex w-full items-center rounded-2xl bg-white/[0.05] py-3 pl-4 pr-11 text-left ring-1 ring-white/10 transition-colors hover:bg-white/10 active:bg-white/[0.12]"
            >
              <span className="min-w-0">
                <span className="block font-mono text-sm">{shortAddress(w.address)}</span>
                <span className="block truncate text-xs text-ink-muted">
                  {lastTotal(w)}, {timeAgo(w.at)}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => onRemove(w.address)}
              aria-label={`Forget ${shortAddress(w.address)} on this device`}
              className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/10 hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                <path d="M7 7l10 10M17 7 7 17" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
