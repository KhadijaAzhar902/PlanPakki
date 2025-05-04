"use client";

import { startTransition, useEffect, useState } from "react";
import { claimHost } from "@/app/p/[slug]/host/actions";

export function ClaimHost({ slug }: { slug: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const token = window.location.hash.slice(1);
    if (!token) {
      setFailed(true);
      return;
    }
    // Take the secret out of the address bar and the history
    window.history.replaceState(null, "", window.location.pathname);
    startTransition(async () => {
      if (!(await claimHost(slug, token))) setFailed(true);
    });
  }, [slug]);

  return failed ? (
    <p role="alert">
      This host link does not work. Copy it again from the device where you made the plan.
    </p>
  ) : (
    <p role="status">Opening your plan…</p>
  );
}
