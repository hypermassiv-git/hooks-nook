function Heart() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="heartbeat inline-block size-4 -translate-y-px align-middle text-[#ff7eb6] drop-shadow-[0_0_6px_rgba(255,126,182,0.6)]"
      fill="currentColor"
      aria-label="love"
      role="img"
    >
      <path d="M12 21s-7.5-4.6-9.6-9.4C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.1 5.4 3.1 1.8-2 3.3-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.1C19.5 16.4 12 21 12 21z" />
    </svg>
  );
}

export function Credit() {
  return (
    <>
      Made with love <Heart /> by{" "}
      <a
        href="https://x.com/hypermassiv"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-ink underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white/70"
      >
        Hyper
      </a>
    </>
  );
}

/**
 * The first screen speaks to the problem Hook's Nook ends: rewards scattered across Neverland's
 * pages and Merkl, and the ones people miss because of it.
 */
export function Hero() {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h1 className="rise text-gradient font-display text-4xl leading-tight tracking-title sm:text-5xl lg:text-6xl">Hook&apos;s Nook</h1>
      <p className="rise mt-5 text-base leading-relaxed text-ink-secondary sm:text-lg" style={{ "--d": "180ms" } as React.CSSProperties}>
        All your Neverland rewards, gathered in one place.
      </p>
      <p className="rise mt-4 text-sm text-ink-secondary" style={{ "--d": "220ms" } as React.CSSProperties}>
        <Credit />
      </p>
    </div>
  );
}

/** Slim header once results are showing, so the rewards sit near the top of the screen. */
export function TopBar({ children, onHome }: { children: React.ReactNode; onHome: () => void }) {
  return (
    <header className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:pt-8">
      <div className="flex items-baseline justify-between gap-4 sm:block">
        <button
          type="button"
          onClick={onHome}
          aria-label="Hook's Nook, back to the start"
          className="text-gradient whitespace-nowrap font-display text-xl tracking-title sm:text-2xl"
        >
          Hook&apos;s Nook
        </button>
        <p className="whitespace-nowrap text-xs text-ink-muted sm:mt-0.5">
          <Credit />
        </p>
      </div>
      <div className="w-full sm:max-w-xl">{children}</div>
    </header>
  );
}
