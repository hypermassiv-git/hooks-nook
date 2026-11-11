import type { Metadata } from "next";
import { Cinzel, Quicksand } from "next/font/google";
import "./globals.css";

const quicksand = Quicksand({ subsets: ["latin"], variable: "--font-quicksand" });
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-cinzel" });

const TITLE = "Hook's Nook: All your Neverland rewards in one place";
const DESCRIPTION = "See every Neverland reward waiting for you, with a direct link to claim each one. Read-only, no wallet needed.";

export const metadata: Metadata = {
  metadataBase: new URL("https://hooks-nook.vercel.app"),
  title: TITLE,
  description: DESCRIPTION,
  // Used for link previews in X, Telegram, Discord, iMessage and Slack.
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Hook's Nook",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${quicksand.variable} ${cinzel.variable}`}>
      {/* Browser extensions (e.g. ColorZilla) add attributes to <body> before React loads. */}
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
