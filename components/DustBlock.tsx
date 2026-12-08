import { tokenAmount } from "@/lib/format";
import type { RewardSection } from "@/lib/data/types";

/** Total DUST waiting, in DUST. Never shown in dollars, to steer people towards locking. */
export function dustAmount(s: RewardSection | undefined): number {
  return s?.lines.flatMap((l) => l.tokens).find((t) => t.symbol === "DUST")?.amount ?? 0;
}

/** One line nudging people to lock, using the claim contract's own quote when it's available. */
export function DustNote({ s }: { s: RewardSection }) {
  const lock = s.dustOptions?.find((o) => o.id === "infinite");
  const now = s.dustOptions?.find((o) => o.id === "now");
  return (
    <p className="mt-4 rounded-panel bg-white/[0.03] ring-1 ring-white/10 p-4 text-sm leading-relaxed text-ink-secondary">
      {lock && now ? (
        <>
          Lock it to keep all <span className="font-semibold text-ink">{tokenAmount(lock.net.amount)} DUST</span> and earn
          weekly USDC as veDUST. Claiming now keeps {tokenAmount(now.net.amount)}.
        </>
      ) : (
        <>Lock it to keep all of it and earn weekly USDC as veDUST. Claiming now has a 50% fee.</>
      )}
    </p>
  );
}
