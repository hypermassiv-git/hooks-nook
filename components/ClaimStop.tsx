"use client";

import { useState } from "react";
import { dustAmount, DustNote } from "@/components/DustBlock";
import { CheckIcon, ExternalIcon, isDust, TokenRow } from "@/components/TokenRow";
import { tokenAmount, usdCents } from "@/lib/format";
import { SECTION_INFO, type Stop } from "@/lib/stops";

const ROWS_SHOWN = 3;

/** One reward type: what's waiting, and a link to the page where it's claimed. */
export function ClaimStop({
  stop,
  opened,
  onOpen,
  onRetry,
}: {
  stop: Stop;
  opened: boolean;
  onOpen: () => void;
  onRetry: () => void;
}) {
  const s = stop.section;
  const [open, setOpen] = useState(false);
  const isDustCard = s.id === "dust";
  const rows = s.lines.flatMap((line) =>
    line.tokens.map((t) => ({ key: `${line.label}-${t.address}`, t, label: s.id === "revenue" ? line.label : line.detail })),
  );
  const shown = open ? rows : rows.slice(0, ROWS_SHOWN);
  const unpriced = rows.some((r) => r.t.usd === null && !isDust(r.t));
  const done = opened && s.status === "ok" && s.lines.length === 0;

  return (
    <article className="panel p-5 sm:p-6" aria-labelledby={`stop-${stop.id}`}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1">
          <h2 id={`stop-${stop.id}`} className="text-[1.18rem] font-semibold sm:text-[1.24rem]">
            {stop.title}
          </h2>
          <p className="text-sm text-ink-muted">{SECTION_INFO[s.id].blurb}</p>
        </div>
        {done ? (
          <span className="flex items-center gap-1.5 text-sm font-semibold text-low">
            <CheckIcon />
            All claimed
          </span>
        ) : s.status === "ok" && (
          <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-3 sm:w-auto">
            {/* DUST is shown in DUST, never in dollars. */}
            <span className="whitespace-nowrap text-2xl font-bold tabular-nums text-reward">
              {isDustCard ? `${tokenAmount(dustAmount(s))} DUST` : usdCents(s.totalUsd)}
            </span>
            <a href={s.claimUrl} target="_blank" rel="noopener noreferrer" onClick={onOpen} className="btn-primary h-11 whitespace-nowrap px-5 text-sm">
              {stop.cta}
              <ExternalIcon />
            </a>
          </div>
        )}
      </header>

      {opened && !done && (
        <p className="mt-3 text-xs text-ink-muted">Opened. When you come back here, amounts refresh on their own.</p>
      )}

      {done ? null : s.status === "error" ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/[0.05] p-4 text-sm">
          <span className="text-ink-secondary">{s.error}</span>
          <button type="button" className="btn-ghost h-9" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : isDustCard ? (
        <DustNote s={s} />
      ) : (
        <div className="mt-4 rounded-2xl bg-white/[0.05] px-4 py-2 text-sm">
          <div className="divide-y divide-white/[0.08]">
            {shown.map((r) => (
              <TokenRow key={r.key} t={r.t} label={r.label} />
            ))}
          </div>
          {rows.length > ROWS_SHOWN && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="w-full py-2 text-left text-sm font-semibold text-lavender hover:underline"
              aria-expanded={open}
            >
              {open ? "Show less" : `Show all ${rows.length}`}
            </button>
          )}
        </div>
      )}

      {s.status === "ok" && (unpriced || s.pending.length > 0 || s.notes.length > 0) && (
        <div className="mt-3 space-y-1 text-xs leading-relaxed text-ink-muted">
          {unpriced && <p>Some tokens have no price, so they aren&apos;t in the total.</p>}
          {s.pending.length > 0 && (
            <p>More on the way: {s.pending.map((t) => `${tokenAmount(t.amount)} ${t.symbol}`).join(", ")}.</p>
          )}
          {s.notes.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </div>
      )}
    </article>
  );
}
