"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";
import { Notice } from "@/components/Notice";
import { dustAmount, DustNote } from "@/components/DustBlock";
import { CheckIcon, isDust, TokenRow } from "@/components/TokenRow";
import { tokenAmount, money } from "@/lib/format";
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
          <h2 id={`stop-${stop.id}`} className="text-lg font-semibold tracking-[0.02em]">
            {stop.title}
          </h2>
          <p className="text-sm text-ink-muted">{SECTION_INFO[s.id].blurb}</p>
        </div>
        {done ? (
          <Badge tone="low">
            <CheckIcon className="size-3.5" />
            All claimed
          </Badge>
        ) : s.status === "ok" && (
          <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-3 sm:w-auto">
            {/* DUST is shown in DUST, never in dollars. */}
            <span className="whitespace-nowrap text-2xl font-semibold tabular-nums text-reward">
              {isDustCard ? `${tokenAmount(dustAmount(s))} DUST` : money(s.totalUsd)}
            </span>
            <a href={s.claimUrl} target="_blank" rel="noopener noreferrer" onClick={onOpen} className="btn-primary h-11 whitespace-nowrap px-5 text-sm">
              {stop.cta}
              <span aria-hidden>↗</span>
            </a>
          </div>
        )}
      </header>

      {opened && !done && (
        <p className="mt-3 text-xs text-ink-muted">Opened. When you come back here, amounts refresh on their own.</p>
      )}

      {done ? null : s.status === "error" ? (
        <Notice
          className="mt-4"
          action={
            <button type="button" className="btn-ghost h-9" onClick={onRetry}>
              Try again
            </button>
          }
        >
          {s.error}
        </Notice>
      ) : isDustCard ? (
        <DustNote s={s} />
      ) : (
        <div className="mt-4 rounded-panel bg-white/[0.03] ring-1 ring-white/10 px-4 py-2 text-sm">
          <div className="divide-y divide-white/5">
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
