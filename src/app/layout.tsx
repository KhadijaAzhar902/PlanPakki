import "@fontsource/baloo-bhaijaan-2/500.css";
import "@fontsource/baloo-bhaijaan-2/700.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Plan Pakki", template: "%s · Plan Pakki" },
  description: "Pick a plan with friends, without the endless group chat.",
};

export const viewport: Viewport = { themeColor: "#c8105f" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <Link className="brand" href="/">
            Plan Pakki
          </Link>
        </header>
        <div className="shell">{children}</div>
      </body>
    </html>
  );
}
