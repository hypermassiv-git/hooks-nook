"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AddressForm } from "@/components/AddressForm";
import { ClaimStop } from "@/components/ClaimStop";
import { dustAmount } from "@/components/DustBlock";
import { Explainer } from "@/components/Explainer";
import { Hero, TopBar } from "@/components/Hero";
import { RecentWallets } from "@/components/RecentWallets";
import { type Progress, SearchProgress, START_PROGRESS } from "@/components/SearchProgress";
import { SummaryRail } from "@/components/SummaryRail";
import { assembleRewards, SOURCE_IDS, type SourceId, type SourceResults, type SourceValues } from "@/lib/data/assemble";
import type { RewardsResponse } from "@/lib/data/types";
import { addressState } from "@/lib/addressState";
import { type RecentWallet, readRecent, removeRecent, saveRecent } from "@/lib/recent";
import { buildStops } from "@/lib/stops";

/** Each line of the search waits at least this long after the one before, so fast answers don't flash past. */
const REVEAL_GAP_MS = 220;
/** A short pause on the finished search before the results replace it. */
const SETTLE_MS = 450;
const MIN_REFRESH_MS = 600;

type State =
  | { kind: "idle" }
  | { kind: "searching"; address: string; progress: Progress; from: "landing" | "results" }
  | { kind: "ready"; data: RewardsResponse; refreshing: boolean }
  | { kind: "error"; address: string; message: string };

async function fetchSource<K extends SourceId>(address: string, source: K): Promise<{ mode: "live" | "mock"; value: SourceValues[K] }> {
  const res = await fetch(`/api/rewards?address=${encodeURIComponent(address)}&source=${source}`, { cache: "no-store" });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error ?? "This source is taking a break.");
  return body;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function hashAddress(): string | null {
  const h = decodeURIComponent(window.location.hash.slice(1)).trim();
  return addressState(h) === "valid" ? h : null;
}

function setHash(address: string | null) {
  // replaceState keeps the Back button for leaving the site, not for every wallet checked.
  history.replaceState(null, "", address ? `#${address}` : window.location.pathname + window.location.search);
}

export function RewardsHub() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [mounted, setMounted] = useState(false);
  const [recent, setRecent] = useState<RecentWallet[]>([]);
  // Claim pages opened during this visit. Cleared when a different address is checked.
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const requestId = useRef(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  const load = useCallback(async (address: string, opts: { silent?: boolean } = {}) => {
    const id = ++requestId.current;
    const current = () => id === requestId.current;
    const prev = stateRef.current;
    const startedAt = Date.now();
    const silent = opts.silent && prev.kind === "ready" && prev.data.address.toLowerCase() === address.toLowerCase();

    if (silent) setState({ ...prev, refreshing: true });
    else {
      const fromLanding = prev.kind === "idle" || (prev.kind === "searching" && prev.from === "landing");
      setState({ kind: "searching", address, progress: START_PROGRESS, from: fromLanding ? "landing" : "results" });
      setOpened(new Set());
    }

    let mode: RewardsResponse["mode"] = "live";
    let lastReveal = Date.now();
    const settled = {} as SourceResults;

    await Promise.all(
      SOURCE_IDS.map(async (source) => {
        let result: SourceResults[typeof source];
        try {
          const body = await fetchSource(address, source);
          mode = body.mode;
          result = { status: "fulfilled", value: body.value } as SourceResults[typeof source];
        } catch (reason) {
          result = { status: "rejected", reason };
        }
        (settled as Record<SourceId, unknown>)[source] = result;
        if (silent) return;
        // Tick lines off in the order they answer, spaced out a little.
        const at = Math.max(Date.now(), lastReveal + REVEAL_GAP_MS);
        lastReveal = at;
        await wait(at - Date.now());
        if (!current()) return;
        setState((s) =>
          s.kind === "searching"
            ? {
                ...s,
                progress: {
                  ...s.progress,
                  [source]: result.status === "fulfilled" ? { state: "done", value: result.value } : { state: "error" },
                },
              }
            : s,
        );
      }),
    );
    // Checking again stays visible for a moment, as in Wisdom of the Wind, so it never just flickers.
    if (silent) await wait(Math.max(0, startedAt + MIN_REFRESH_MS - Date.now()));
    if (!current()) return;

    if (SOURCE_IDS.every((s) => settled[s].status === "rejected")) {
      // A failed refresh keeps what's on screen rather than wiping it.
      if (silent) setState({ ...prev, refreshing: false });
      else setState({ kind: "error", address, message: "We couldn't reach Neverland or Merkl right now. Try again in a minute." });
      return;
    }

    const data = assembleRewards(address, mode, settled);
    if (!silent) await wait(SETTLE_MS);
    if (!current()) return;
    setState({ kind: "ready", data, refreshing: false });
    setHash(data.address);
    setRecent(
      saveRecent({
        address: data.address,
        totalUsd: data.totalUsd,
        dust: dustAmount(data.sections.find((s) => s.id === "dust" && s.status === "ok")),
        at: Date.now(),
      }),
    );
  }, []);

  const goHome = useCallback(() => {
    requestId.current++;
    setHash(null);
    setState({ kind: "idle" });
    setRecent(readRecent());
  }, []);

  // On first load: remember recent wallets, and open a shared or bookmarked /#0x... link straight away.
  useEffect(() => {
    setRecent(readRecent());
    setMounted(true);
    const fromLink = hashAddress();
    if (fromLink) load(fromLink);
    function onHashChange() {
      const a = hashAddress();
      const s = stateRef.current;
      const shown = s.kind === "ready" ? s.data.address : s.kind === "idle" ? null : s.address;
      if (a && a.toLowerCase() !== shown?.toLowerCase()) load(a);
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [load]);

  // After someone opens a claim page and comes back, refresh so claimed rewards drop off.
  useEffect(() => {
    if (opened.size === 0) return;
    function onReturn() {
      const s = stateRef.current;
      if (document.visibilityState === "visible" && s.kind === "ready") load(s.data.address, { silent: true });
    }
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
  }, [opened, load]);

  const searching = state.kind === "searching";
  // A search started from the landing screen stays on it, so the hand-over feels like one motion.
  const onLanding = state.kind === "idle" || (state.kind === "searching" && state.from === "landing");

  if (state.kind === "idle" || onLanding) {
    return (
      // The explainer sets the landing's height, so the gap down to the disclaimer stays the same on
      // tall screens. While searching it's hidden, and the min-height stops the disclaimer jumping up.
      <section className={`relative isolate pt-20 sm:pt-28 ${searching ? "min-h-[86dvh] pb-12" : "pb-4 sm:pb-12"}`}>
        <Hero />
        <div className="relative mx-auto mt-10 w-full max-w-2xl">
          {state.kind === "searching" ? (
            <SearchProgress address={state.address} progress={state.progress} />
          ) : !mounted ? (
            <div className="h-[168px] w-full sm:h-[108px]" aria-hidden />
          ) : (
            <>
              <AddressForm initial="" busy={false} onSubmit={load}>
                {recent.length > 0 && (
                  <RecentWallets wallets={recent} onPick={load} onRemove={(a) => setRecent(removeRecent(a))} />
                )}
              </AddressForm>
            </>
          )}
        </div>
        {state.kind === "idle" && mounted && <Explainer />}
      </section>
    );
  }

  const address = state.kind === "ready" ? state.data.address : state.address;

  return (
    <>
      <TopBar onHome={goHome}>
        <AddressForm key={address} compact initial={address} busy={searching} onSubmit={(a) => load(a)} />
      </TopBar>

      <div className="mt-6">
        {state.kind === "searching" && <SearchProgress address={state.address} progress={state.progress} />}

        {state.kind === "error" && (
          <div className="panel mx-auto max-w-3xl p-8 text-center">
            <p className="text-ink-secondary">{state.message}</p>
            <button type="button" className="btn-ghost mt-4" onClick={() => load(state.address)}>
              Try again
            </button>
          </div>
        )}

        {state.kind === "ready" && (
          <Results
            data={state.data}
            refreshing={state.refreshing}
            opened={opened}
            onOpen={(id) => setOpened((o) => new Set(o).add(id))}
            onRefresh={() => load(state.data.address, { silent: true })}
          />
        )}
      </div>
    </>
  );
}

function Results({
  data,
  refreshing,
  opened,
  onOpen,
  onRefresh,
}: {
  data: RewardsResponse;
  refreshing: boolean;
  opened: Set<string>;
  onOpen: (id: string) => void;
  onRefresh: () => void;
}) {
  const stops = buildStops(data.sections, opened);
  return (
    <div className="rise grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-6">
      <SummaryRail data={data} refreshing={refreshing} onRefresh={onRefresh} />
      {/* Dimmed while checking again, as in Wisdom of the Wind. */}
      <div className={`flex min-w-0 flex-col gap-4 transition-opacity duration-200 ${refreshing ? "opacity-50" : ""}`}>
        {stops.length === 0 ? (
          <div className="panel p-8 text-center">
            <p className="font-semibold">You&apos;re all caught up</p>
            <p className="mt-1 text-sm text-ink-secondary">Nothing is waiting to be claimed right now.</p>
          </div>
        ) : (
          stops.map((stop) => (
            <ClaimStop key={stop.id} stop={stop} opened={opened.has(stop.id)} onOpen={() => onOpen(stop.id)} onRetry={onRefresh} />
          ))
        )}
      </div>
    </div>
  );
}
