import type { CSSProperties } from "react";

// Gold catching the light in the nook. Positions are fixed so server and client render the same thing,
// and they hug the edges so nothing twinkles over the title or the address box. Pinned to the viewport
// and shown on every screen, like Wisdom of the Wind's drifting motes.
type Spark = { x: number; y: number; size: number; dur: number; delay: number; phone?: boolean; phoneOnly?: boolean };

const SPARKS: Spark[] = [
  { x: 7, y: 5, size: 18, dur: 10.4, delay: 0, phone: true },
  { x: 14, y: 30, size: 10, dur: 8.8, delay: 3.2 },
  { x: 4, y: 52, size: 13, dur: 12.2, delay: 6.2 },
  { x: 12, y: 74, size: 19, dur: 11.2, delay: 1.8 },
  { x: 7, y: 92, size: 11, dur: 9.6, delay: 4.8, phone: true },
  { x: 93, y: 8, size: 14, dur: 9.8, delay: 4, phone: true },
  { x: 86, y: 26, size: 21, dur: 12.6, delay: 0.8 },
  { x: 95, y: 44, size: 10, dur: 8.4, delay: 7.2 },
  { x: 88, y: 64, size: 14, dur: 10.8, delay: 2.4 },
  { x: 91, y: 94, size: 18, dur: 11.8, delay: 8.2, phone: true },
  { x: 30, y: 4, size: 10, dur: 9.2, delay: 5.8 },
  { x: 70, y: 96, size: 11, dur: 10.2, delay: 3.8, phone: true },
  // Fills the empty space below the address box on a phone.
  { x: 14, y: 66, size: 11, dur: 9.4, delay: 6.6, phone: true, phoneOnly: true },
];


const vars = (v: Record<string, string>) => v as CSSProperties;

export function GoldSparkles() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* The same soft glow behind the title as Wisdom of the Wind and Mermaid Maths. */}
      <div className="absolute left-1/2 top-24 h-72 w-[42rem] max-w-[120vw] -translate-x-1/2">
        <div className="glow-pulse h-full w-full rounded-full bg-violet/25 blur-3xl" />
      </div>
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="gold-spark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff6d8" />
            <stop offset="0.45" stopColor="#ffd77a" />
            <stop offset="1" stopColor="#e9a23b" />
          </linearGradient>
        </defs>
      </svg>
      {SPARKS.map((s, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={s.size}
          height={s.size}
          className={`gold-spark absolute ${s.phoneOnly ? "sm:hidden" : s.phone ? "" : "hidden sm:block"}`}
          style={vars({
            left: `${s.x}%`,
            top: `${s.y}%`,
            "--dur": `${s.dur}s`,
            "--d": `${s.delay}s`,
          })}
        >
          <path d="M12 0C12.8 7.2 16.8 11.2 24 12C16.8 12.8 12.8 16.8 12 24C11.2 16.8 7.2 12.8 0 12C7.2 11.2 11.2 7.2 12 0Z" fill="url(#gold-spark)" />
        </svg>
      ))}
    </div>
  );
}
