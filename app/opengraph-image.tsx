import { shareImage } from "@/lib/brand";

export const alt = "Hook's Nook: All your Neverland rewards in one place";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage({ motif: "glint", name: "Hook's Nook", tagline: "All your Neverland rewards in one place", domain: "hooksnook.neverland.money" });
}
