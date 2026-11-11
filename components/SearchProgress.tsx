import { CheckIcon } from "@/components/TokenRow";
import { linesUsd } from "@/lib/data/amounts";
import type { SourceId, SourceValues } from "@/lib/data/assemble";
import { shortAddress, tokenAmount, usdCents } from "@/lib/format";

export type SourceProgress<K extends SourceId = SourceId> =
  | { state: "searching" }
  | { state: "done"; value: SourceValues[K] }
  | { state: "error" };

export type Progress = { [K in SourceId]: SourceProgress<K> };

export const START_PROGRESS: Progress = {
  dust: { state: "searching" },
  revenue: { state: "searching" },
  merkl: { state: "searching" },
};

const ROWS: { id: SourceId; searching: string; failed: string }[] = [
  { id: "dust", searching: "Looking for DUST rewards", failed: "Couldn't reach Neverland" },
  { id: "revenue", searching: "Checking your veDUST locks", failed: "Couldn't reach Neverland" },
  { id: "merkl", searching: "Asking Merkl", failed: "Couldn't reach Merkl" },
];

/** What each source turned up, in a few plain words. */
export function foundText<K extends SourceId>(id: K, value: SourceValues[K]): string {
  if (id === "dust") {
    const v = value as SourceValues["dust"];
    const dust = v.lines.flatMap((l) => l.tokens).find((t) => t.symbol === "DUST")?.amount ?? 0;
    return dust > 0 ? `Found ${tokenAmount(dust)} DUST` : "No DUST waiting";
  }
  if (id === "revenue") {
    const v = value as SourceValues["revenue"];
    if (v.lockCount === 0) return "No veDUST locks found";
    const locks = `${v.lockCount} ${v.lockCount === 1 ? "lock" : "locks"}`;
    const usd = linesUsd(v.lines);
    return usd > 0 ? `${usdCents(usd)} in USDC across ${locks}` : `Nothing waiting across ${locks}`;
  }
  const v = value as SourceValues["merkl"];
  const lines = [...v.lp.lines, ...v.other.lines];
  const usd = linesUsd(lines);
  if (usd > 0) return `${usdCents(usd)} waiting`;
  return lines.length ? "Rewards waiting" : "Nothing on Merkl";
}

/**
 * The wait, made useful: each reward source ticks off as it really answers, while a soft band of
 * light sweeps through the panel. Reads the same on phones and desktops.
 */
export function SearchProgress({ address, progress }: { address: string; progress: Progress }) {
  return (
    <section className="search-sweep panel relative mx-auto w-full max-w-3xl overflow-hidden p-5 sm:p-6" aria-live="polite" aria-busy="true">
      <p>
        <span className="label block">Searching the nook</span>
        <span className="block truncate font-mono text-sm text-ink-secondary">{shortAddress(address)}</span>
      </p>
      <ul className="mt-5 divide-y divide-white/[0.08]">
        {ROWS.map((row) => {
          const p = progress[row.id];
          return (
            <li key={row.id} className="flex items-center gap-3 py-3">
              <span className="flex size-6 shrink-0 items-center justify-center" aria-hidden>
                {p.state === "searching" ? (
                  <span className="search-dot size-2.5 rounded-full bg-lavender" />
                ) : p.state === "done" ? (
                  <span className="flex size-6 items-center justify-center rounded-full bg-low/15 text-low">
                    <CheckIcon />
                  </span>
                ) : (
                  <span className="flex size-6 items-center justify-center rounded-full bg-medium/15 text-sm font-bold text-medium">!</span>
                )}
              </span>
              <span className={`min-w-0 flex-1 ${p.state === "searching" ? "text-ink-secondary" : "font-semibold"}`}>
                {p.state === "searching" ? `${row.searching}...` : p.state === "done" ? foundText(row.id, p.value) : row.failed}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
