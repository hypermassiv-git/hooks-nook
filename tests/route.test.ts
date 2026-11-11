import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/rewards/route";

const ADDR = "0x58B313fFeD04F24e2aAE602f7e928081A170EbBC";
const get = (q: string) => GET(new Request(`http://localhost/api/rewards?${q}`));

describe("GET /api/rewards", () => {
  it("rejects a bad address", async () => {
    expect((await get("address=nope&source=dust")).status).toBe(400);
  });

  it("rejects a missing or unknown source", async () => {
    expect((await get(`address=${ADDR}`)).status).toBe(400);
    expect((await get(`address=${ADDR}&source=lp`)).status).toBe(400);
  });

  it("returns one source in sample mode", async () => {
    const res = await get(`address=${ADDR}&source=dust`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.mode).toBe("mock");
    expect(body.value.options.map((o: { id: string }) => o.id)).toEqual(["infinite", "now"]);
  });

  it("reports a failing source as unavailable", async () => {
    expect((await get("address=0x000000000000000000000000000000000000dead&source=revenue")).status).toBe(503);
  });
});
