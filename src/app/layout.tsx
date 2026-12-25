import "@fontsource/baloo-bhaijaan-2/500.css";
import "@fontsource/baloo-bhaijaan-2/700.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { getOrigin } from "@/lib/origin";

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(await getOrigin()),
    title: { default: "Plan Pakki", template: "%s · Plan Pakki" },
    description: "Pick a plan with friends, without the endless group chat.",
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#c8105f" },
    { media: "(prefers-color-scheme: dark)", color: "#a30d4e" },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // A nonce only works once, so no page can be made ahead of time
  await connection();
  return (
    <html lang="en">
      <body>
        <header className="top">
          <Link className="brand" href="/">
            Plan Pakki
          </Link>
        </header>
        <div className="shell">{children}</div>
        <footer>
          <Link href="/privacy">Privacy</Link>
        </footer>
      </body>
    </html>
  );
}
