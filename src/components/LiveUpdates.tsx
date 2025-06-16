"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const PAUSE = 6000;

/** Loads fresh data when the plan has changed since this page was made. */
export function LiveUpdates({ slug, version }: { slug: string; version: string }) {
  const router = useRouter();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;

    async function look() {
      if (document.visibilityState === "visible") {
        try {
          const response = await fetch(`/p/${slug}/version`);
          if (!stopped && response.ok && (await response.text()) !== version) router.refresh();
        } catch {
          // No connection right now. The next look may work.
        }
      }
      if (!stopped) timer = setTimeout(look, PAUSE);
    }

    function onVisible() {
      if (document.visibilityState !== "visible") return;
      clearTimeout(timer);
      look();
    }

    timer = setTimeout(look, PAUSE);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [slug, version, router]);

  return null;
}
