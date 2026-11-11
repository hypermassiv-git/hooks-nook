import type { RewardSection, SectionId } from "@/lib/data/types";

/** One card per reward type, each with the page it's claimed on. Shown in this order. */
export interface StopDef {
  id: SectionId;
  title: string;
  host: string;
  cta: string;
}

export const STOP_DEFS: StopDef[] = [
  { id: "dust", title: "DUST rewards", host: "app.neverland.money", cta: "Claim" },
  { id: "revenue", title: "veDUST revenue", host: "app.neverland.money", cta: "Claim" },
  { id: "lp", title: "LP rewards", host: "app.neverland.money", cta: "Claim" },
  { id: "merkl", title: "Merkl rewards", host: "app.merkl.xyz", cta: "Claim" },
];

export const SECTION_INFO: Record<SectionId, { name: string; blurb: string; color: string }> = {
  dust: { name: "DUST rewards", blurb: "From lending and borrowing", color: "var(--color-brand-from)" },
  revenue: { name: "veDUST revenue", blurb: "Your USDC share, per lock", color: "var(--color-reward)" },
  lp: { name: "LP rewards", blurb: "For USDC and DUST liquidity", color: "var(--color-low)" },
  merkl: { name: "Merkl rewards", blurb: "Other apps and campaigns on Monad", color: "var(--color-medium)" },
};

export interface Stop extends StopDef {
  section: RewardSection;
}

/** Something to claim, or a source that failed and needs a retry. */
export function hasSomething(s: RewardSection) {
  return s.status === "error" || s.lines.length > 0;
}

/**
 * The cards worth showing: reward types with something to claim or a failed load, plus any card
 * whose claim page was opened, so it can show "All claimed" once its rewards are gone.
 */
export function buildStops(sections: RewardSection[], opened: ReadonlySet<string> = new Set()): Stop[] {
  const byId = new Map(sections.map((s) => [s.id, s]));
  return STOP_DEFS.flatMap((def) => {
    const section = byId.get(def.id);
    return section && (hasSomething(section) || opened.has(def.id)) ? [{ ...def, section }] : [];
  });
}
