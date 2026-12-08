import { iconImage } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Square corners: iOS rounds home-screen icons itself.
export default function AppleIcon() {
  return iconImage("glint", 180, { rounded: false });
}
