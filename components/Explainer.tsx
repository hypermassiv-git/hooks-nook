"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TokenIcon } from "@/components/TokenIcon";
import type { SectionId } from "@/lib/data/types";
import { SECTION_INFO } from "@/lib/stops";

/**
 * What Hook's Nook does, in one picture: rewards from four places flow into one check. Left to right on wide screens, top to bottom on phones.
 * Purely illustrative, so it's hidden from screen readers and described in words instead.
 */

const SOURCES: { id: SectionId; icons: string[]; where: string }[] = [
  { id: "dust", icons: ["dust"], where: "Neverland" },
  { id: "revenue", icons: ["usdc"], where: "Neverland" },
  { id: "lp", icons: ["usdc", "dust"], where: "Neverland" },
  { id: "merkl", icons: ["mon", "ausd", "shmon"], where: "Merkl" },
];

// Wide layout geometry, in pixels: four 60px chips with 14px gaps.
const COL_H = 282;
const MID = COL_H / 2;
const CHIP_Y = [30, 104, 178, 252];
const IN_W = 220;

const color = (id: SectionId) => SECTION_INFO[id].color;
const vars = (v: Record<string, string>) => v as CSSProperties;

/** 64px from what's above and below on phones, 96px on wider screens (the landing's padding plus the disclaimer's margin). */
export function Explainer() {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  // The parts fade up once, when the picture comes into view.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const step = (d: number, extra = "") => ({
    className: `${shown ? "rise" : "motion-safe:opacity-0"} ${extra}`,
    style: vars({ "--d": `${d}ms` }),
  });

  return (
    <section ref={ref} className={`mx-auto w-full max-w-5xl mt-16 sm:mt-24`} aria-label="What Hook's Nook does">
      <p className="sr-only">
        Neverland and Merkl pay rewards in four different places: DUST rewards, veDUST revenue, LP rewards and Merkl
        rewards. Hook&apos;s Nook checks all four for your wallet and shows them together.
      </p>

      {/* Wide screens: left to right. */}
      <div aria-hidden className="hidden items-start justify-center lg:flex">
        <Column caption="Four places rewards land" {...step(0)}>
          <div className="flex w-[300px] flex-col gap-3.5">
            {SOURCES.map((s) => (
              <SourceChip key={s.id} {...s} />
            ))}
          </div>
        </Column>

        <Column caption="" {...step(150)}>
          <svg width={IN_W} height={COL_H} viewBox={`0 0 ${IN_W} ${COL_H}`} className="overflow-visible">
            {CHIP_Y.map((y, i) => {
              const d = `M0 ${y} C ${IN_W * 0.55} ${y}, ${IN_W * 0.45} ${MID}, ${IN_W} ${MID}`;
              return <Flow key={i} d={d} stroke={color(SOURCES[i].id)} delay={i * 0.6} />;
            })}
          </svg>
        </Column>

        <Column caption="One check, every reward shown" {...step(300)}>
          <div className="flex h-[282px] items-center">
            <MiniSummary className="w-[320px]" large />
          </div>
        </Column>
      </div>

      {/* Phones and tablets: top to bottom. */}
      <div aria-hidden className="mx-auto flex max-w-md flex-col items-stretch lg:hidden">
        <p {...step(0, "label text-center")}>
          Four places rewards land
        </p>
        <div {...step(0, "mt-3 grid grid-cols-2 gap-2.5")}>
          {SOURCES.map((s) => (
            <SourceChip key={s.id} {...s} compact />
          ))}
        </div>

        <svg viewBox="0 0 320 64" {...step(150, "block w-full overflow-visible")}>
          {[70, 90, 230, 250].map((x, i) => (
            <Flow
              key={i}
              d={`M${x} 0 C ${x} 34, 160 30, 160 64`}
              stroke={color(SOURCES[i < 2 ? i * 2 : i === 2 ? 1 : 3].id)}
              delay={i * 0.6}
            />
          ))}
        </svg>

        <div {...step(300)}>
          <MiniSummary className="w-full" />
          <p className="label mt-3 text-center">One check, every reward shown</p>
        </div>
      </div>
    </section>
  );
}

function Column({
  caption,
  className,
  style,
  children,
}: {
  caption: string;
  className: string;
  style: CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col items-center ${className}`} style={style}>
      {/* Every column keeps the caption row, so the lines meet the chips at the right height. */}
      <p className="label mb-4 h-5 whitespace-nowrap text-center">{caption}</p>
      {children}
    </div>
  );
}

/** A line of the picture, with a small glowing dot travelling along it towards the check. */
function Flow({ d, stroke, delay }: { d: string; stroke: string; delay: number }) {
  return (
    <g>
      <path d={d} fill="none" style={{ stroke }} strokeOpacity={0.45} strokeWidth={1.5} strokeLinecap="round" />
      <circle r={3} className="travel-dot" style={{ fill: stroke, filter: `drop-shadow(0 0 4px ${stroke})` }}>
        <animateMotion dur="3.6s" begin={`${delay}s`} repeatCount="indefinite" path={d} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.4 0 0.2 1" />
      </circle>
    </g>
  );
}

function SourceChip({ id, icons, where, compact = false }: { id: SectionId; icons: string[]; where: string; compact?: boolean }) {
  return (
    // On a phone the icons sit above the name, so names fit half the screen's width.
    <div className={`panel flex rounded-2xl px-3 ${compact ? "flex-col items-start gap-2 py-3" : "h-[60px] items-center gap-3.5 px-4"}`}>
      {/* Overlapping icons each sit on a thin cut-out in the card's own colour, so the stack reads cleanly. */}
      {/* A fixed-width icon slot on wide screens keeps every name lined up. */}
      <span className={`flex shrink-0 ${compact ? "" : "w-[66px] justify-end"}`}>
        {icons.map((sym, i) => (
          <span key={sym} className={`flex rounded-full bg-[#300d5a] p-[2px] ${i ? "-ml-2.5" : "-ml-[2px]"}`} style={{ zIndex: icons.length - i }}>
            <TokenIcon symbol={sym} size={compact ? 22 : 26} />
          </span>
        ))}
      </span>
      <span className="min-w-0">
        <span className={`flex items-center gap-1.5 font-semibold leading-tight ${compact ? "text-sm" : "text-[15px]"}`}>
          <span className="size-2 shrink-0 rounded-full" style={{ background: color(id) }} />
          <span className="truncate">{SECTION_INFO[id].name}</span>
        </span>
        <span className="block text-xs text-ink-muted">{where}</span>
      </span>
    </div>
  );
}

/** A small, clearly made-up copy of the results summary: shapes, not figures. */
function MiniSummary({ className = "", large = false }: { className?: string; large?: boolean }) {
  const split: [SectionId, number][] = [
    ["revenue", 46],
    ["lp", 22],
    ["merkl", 32],
  ];
  return (
    <div className={`panel relative overflow-hidden rounded-3xl ${large ? "p-6" : "p-5"} shadow-[0_0_60px_-12px_rgba(154,92,255,0.55)] ring-1 ring-lavender/25 ${className}`}>
      <p className="label">Ready to claim</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={`rounded-lg bg-reward/70 blur-[3px] ${large ? "h-8 w-36" : "h-7 w-28"}`} />
      </div>
      <div className="mt-1.5 flex items-center gap-1.5">
        <span className="text-xs font-semibold text-lavender">Plus</span>
        <span className="h-3 w-12 rounded bg-lavender/50 blur-[2px]" />
        <span className="text-xs font-semibold text-lavender">DUST</span>
      </div>
      <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-white/10">
        {split.map(([id, w]) => (
          <span key={id} style={{ width: `${w}%`, background: color(id) }} />
        ))}
      </div>
      <ul className={large ? "mt-4 space-y-2.5" : "mt-3.5 space-y-2"}>
        {SOURCES.map((s, i) => (
          <li key={s.id} className={`flex items-center justify-between gap-3 ${large ? "text-sm" : "text-xs"}`}>
            <span className="flex items-center gap-1.5 text-ink-secondary">
              <span className="size-1.5 rounded-full" style={{ background: color(s.id) }} />
              {SECTION_INFO[s.id].name}
            </span>
            <span className="h-2 rounded bg-white/25 blur-[1.5px]" style={{ width: `${[30, 22, 18, 26][i]}px` }} />
          </li>
        ))}
      </ul>
    </div>
  );
}
