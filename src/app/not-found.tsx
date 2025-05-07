import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main className="stack">
      <h1>Nothing here</h1>
      <p>Check that you opened the whole link. Part of it may be missing.</p>
      <Link className="button" href="/">
        Go to the start
      </Link>
    </main>
  );
}
