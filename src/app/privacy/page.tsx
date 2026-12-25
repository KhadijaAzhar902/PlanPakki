import type { Metadata } from "next";
import { KEEP_DAYS } from "@/lib/cleanup";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <main className="stack">
      <h1>Privacy</h1>
      <h2>What is stored</h2>
      <p>
        The plan, the names people type in, their votes, ideas and comments, and whether the host
        marked somebody as paid. There are no accounts, phone numbers or email addresses.
      </p>
      <h2>Who can see it</h2>
      <p>
        Everyone who has the link of a plan sees the plan, the names, the votes and the comments.
        Only the host sees who has paid. A first name or a nickname is enough.
      </p>
      <h2>Cookies</h2>
      <p>
        A cookie remembers that you are the host or a voter of a plan. Your browser also remembers
        that you have seen the confetti. Nothing follows you around, and there are no ads.
      </p>
      <h2>Your address on the internet</h2>
      <p>
        It is turned into a code to stop floods of requests. The code is deleted when somebody uses
        the app after its time is up, which is one hour at most.
      </p>
      <h2>When it is deleted</h2>
      <p>
        {KEEP_DAYS} days after the last date of the plan, the next time anybody makes a new one. The
        host can delete a plan at any time.
      </p>
      <h2>Other companies</h2>
      <p>
        WhatsApp, Google Maps and Google Calendar only open when you tap their links. They then
        receive what is in the link.
      </p>
    </main>
  );
}
