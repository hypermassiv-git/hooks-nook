import type { CSSProperties } from "react";

// Gold catching the light in the nook. Positions are fixed so server and client render the same thing,
// and they hug the edges so nothing twinkles over the title or the address box.
type Spark = { x: number; y: number; size: number; dur: number; delay: number; phone?: boolean; phoneOnly?: boolean };

const SPARKS: Spark[] = [
  { x: 7, y: 5, size: 30, dur: 5.2, delay: 0, phone: true },
  { x: 14, y: 30, size: 16, dur: 4.4, delay: 1.6 },
  { x: 4, y: 52, size: 22, dur: 6.1, delay: 3.1 },
  { x: 12, y: 74, size: 32, dur: 5.6, delay: 0.9 },
  { x: 7, y: 92, size: 19, dur: 4.8, delay: 2.4, phone: true },
  { x: 93, y: 8, size: 24, dur: 4.9, delay: 2.0, phone: true },
  { x: 86, y: 26, size: 35, dur: 6.3, delay: 0.4 },
  { x: 95, y: 44, size: 16, dur: 4.2, delay: 3.6 },
  { x: 88, y: 64, size: 24, dur: 5.4, delay: 1.2 },
  { x: 91, y: 94, size: 30, dur: 5.9, delay: 4.1, phone: true },
  { x: 30, y: 4, size: 16, dur: 4.6, delay: 2.9 },
  { x: 70, y: 96, size: 19, dur: 5.1, delay: 1.9, phone: true },
  // Sits in the gap between the credit and the address box on a phone.
  { x: 14, y: 51, size: 18, dur: 4.7, delay: 3.3, phone: true, phoneOnly: true },
];


const vars = (v: Record<string, string>) => v as CSSProperties;

export function GoldSparkles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden">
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
