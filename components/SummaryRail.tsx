import { Notice } from "@/components/Notice";
import { dustAmount } from "@/components/DustBlock";
import { EXPLORER_ADDRESS } from "@/config/links";
import { shortAddress, tokenAmount, money } from "@/lib/format";
import type { RewardsResponse } from "@/lib/data/types";
import { SECTION_INFO } from "@/lib/stops";

export function SummaryRail({ data, refreshing, onRefresh }: { data: RewardsResponse; refreshing: boolean; onRefresh: () => void }) {
  const dust = dustAmount(data.sections.find((s) => s.id === "dust" && s.status === "ok"));
  // DUST has no dollar value, so the bar splits only the dollar total.
  const parts = data.sections.filter((s) => s.status === "ok" && s.totalUsd > 0);
  const time = new Date(data.updatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  return (
    <aside className="panel p-5 sm:p-6 lg:sticky lg:top-6" aria-label="Summary">
      <p className="label">Ready to claim</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-reward">{money(data.totalUsd)}</p>
      {dust > 0 && <p className="mt-1 text-sm font-semibold text-lavender">Plus {tokenAmount(dust)} DUST</p>}

      {parts.length > 0 && (
        <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-white/10" role="img" aria-label="Share of the dollar total by reward type">
          {parts.map((s) => (
            <span key={s.id} style={{ width: `${(s.totalUsd / data.totalUsd) * 100}%`, background: SECTION_INFO[s.id].color }} />
          ))}
        </div>
      )}

      <dl className="mt-4 space-y-2 text-sm">
        {data.sections.map((s) => (
          <div key={s.id} className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-ink-secondary">
              <span className="size-2 rounded-full" style={{ background: SECTION_INFO[s.id].color }} aria-hidden />
              {SECTION_INFO[s.id].name}
            </dt>
            <dd className="tabular-nums">
              {s.status === "error" ? (
                <span className="text-ink-muted">Not loaded</span>
              ) : s.id === "dust" ? (
                `${tokenAmount(dust)} DUST`
              ) : (
                money(s.totalUsd)
              )}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-ink-muted">
        <span>
          <a
            href={EXPLORER_ADDRESS(data.address)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-ink-secondary underline decoration-white/30 underline-offset-4 hover:decoration-white/70"
          >
            {shortAddress(data.address)}
          </a>
          <span className="block pt-1" aria-live="polite">{refreshing ? "Checking…" : `Checked at ${time}`}</span>
        </span>
        <button type="button" className="btn-ghost h-9" onClick={onRefresh} disabled={refreshing}>
          <span className={refreshing ? "animate-spin" : ""} aria-hidden>
            ↻
          </span>
          Refresh
        </button>
      </div>
      {data.mode === "mock" && <Notice className="mt-3">Sample data. Set DATA_MODE=live to read real rewards.</Notice>}
    </aside>
  );
}
