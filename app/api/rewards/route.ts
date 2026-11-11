import { getAddress, isAddress } from "viem";
import { getDataMode } from "@/config/mode";
import { getSource } from "@/lib/data";
import { isSourceId } from "@/lib/data/assemble";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** One reward source for one address: `?address=0x...&source=dust|revenue|merkl`. Read-only. */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const raw = params.get("address")?.trim() ?? "";
  const source = params.get("source");
  if (!isAddress(raw, { strict: false })) {
    return Response.json({ error: "That doesn't look like a wallet address. It should start with 0x and be 42 characters long." }, { status: 400 });
  }
  if (!isSourceId(source)) {
    return Response.json({ error: "Unknown reward source." }, { status: 400 });
  }
  try {
    const value = await getSource(getAddress(raw), source);
    return Response.json(
      { mode: getDataMode(), value },
      { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } },
    );
  } catch (err) {
    console.error(`[api/rewards] ${source} failed:`, err);
    return Response.json({ error: "This source is taking a break. Try again in a minute." }, { status: 503 });
  }
}
