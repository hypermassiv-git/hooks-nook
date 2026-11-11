/**
 * Wallets checked recently on this device, with what was waiting last time. Kept in this browser
 * only, never sent anywhere. Reads and writes never throw: storage can be blocked or corrupted.
 */
export interface RecentWallet {
  address: string;
  totalUsd: number;
  dust: number;
  /** When it was last checked, in milliseconds since 1970. */
  at: number;
}

export const RECENT_KEY = "hooks-nook:recent";
export const MAX_RECENT = 3;

type Store = Pick<Storage, "getItem" | "setItem">;

function storage(): Store | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function isRecent(v: unknown): v is RecentWallet {
  const r = v as RecentWallet;
  return (
    !!r &&
    typeof r.address === "string" &&
    /^0x[0-9a-fA-F]{40}$/.test(r.address) &&
    Number.isFinite(r.totalUsd) &&
    Number.isFinite(r.dust) &&
    Number.isFinite(r.at)
  );
}

export function readRecent(store: Store | null = storage()): RecentWallet[] {
  try {
    const parsed = JSON.parse(store?.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isRecent).slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

function write(list: RecentWallet[], store: Store | null): RecentWallet[] {
  try {
    store?.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    // Private windows can block storage. Remembering wallets is only a convenience.
  }
  return list;
}

/** Puts a wallet first, replacing any earlier entry for it whatever the letter case. */
export function saveRecent(entry: RecentWallet, store: Store | null = storage()): RecentWallet[] {
  const rest = readRecent(store).filter((r) => r.address.toLowerCase() !== entry.address.toLowerCase());
  return write([entry, ...rest].slice(0, MAX_RECENT), store);
}

export function removeRecent(address: string, store: Store | null = storage()): RecentWallet[] {
  return write(readRecent(store).filter((r) => r.address.toLowerCase() !== address.toLowerCase()), store);
}

/** "just now", "5 minutes ago", "2 days ago". */
export function timeAgo(at: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - at) / 1000));
  const units: [number, string][] = [
    [86_400, "day"],
    [3_600, "hour"],
    [60, "minute"],
  ];
  for (const [size, name] of units) {
    const n = Math.floor(s / size);
    if (n >= 1) return `${n} ${name}${n === 1 ? "" : "s"} ago`;
  }
  return "just now";
}
