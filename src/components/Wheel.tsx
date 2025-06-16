"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { spinWheel } from "@/app/p/[slug]/actions";
import { KINDS } from "@/lib/kinds";
import type { Option } from "@/lib/plans";
import { landingAngle, pointAt, sliceMiddle, slicePath } from "@/lib/wheel";
import styles from "./Wheel.module.css";

type Props = { slug: string; tied: Option[]; winner: Option | null; canSpin: boolean };

/** How long the wheel turns. People who prefer less motion do not wait. */
function spinTime(): number {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 4200;
}

export function Wheel({ slug, tied, winner, canSpin }: Props) {
  const router = useRouter();
  const [spun, setSpun] = useState<string>();
  const [spinning, setSpinning] = useState(false);
  const [failed, setFailed] = useState(false);
  // A winner that was there from the start needs no show. One that arrives later turns the wheel.
  const [known, setKnown] = useState(winner?.id);
  const [turned, setTurned] = useState(false);
  const arrived = winner && winner.id !== known && !spun;
  const stop = tied.findIndex((option) => option.id === (spun ?? winner?.id));
  const angle = stop < 0 ? 0 : landingAngle(stop, tied.length, spun || arrived || turned ? 5 : 0);

  useEffect(() => {
    if (!arrived) return;
    setTurned(true);
    const timer = setTimeout(() => setKnown(winner.id), spinTime());
    return () => clearTimeout(timer);
  }, [arrived, winner]);

  async function onSpin() {
    setSpinning(true);
    setFailed(false);
    try {
      const winnerId = await spinWheel(slug);
      // Null means that a new vote has just ended the tie, so there is nothing to wait for
      if (winnerId) {
        setSpun(winnerId);
        await new Promise((resolve) => setTimeout(resolve, spinTime()));
      }
      router.refresh();
    } catch {
      setFailed(true);
    }
    setSpinning(false);
  }

  return (
    <section className={styles.wheel} aria-label="Tie-breaker wheel">
      <div className={styles.frame}>
        <svg
          viewBox="-104 -104 208 208"
          aria-hidden="true"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <circle r="103" className={styles.rim} />
          {tied.map((option, index) => {
            const middle = pointAt(sliceMiddle(index, tied.length), 62);
            return (
              <g key={option.id}>
                <path d={slicePath(index, tied.length, 98)} className={styles.slice} />
                <text x={middle.x} y={middle.y} className={styles.emoji}>
                  {KINDS[option.kind].emoji}
                </text>
              </g>
            );
          })}
          <circle r="12" className={styles.rim} />
        </svg>
      </div>
      <p role="status">
        {!spinning && !arrived && winner && (
          <>
            The wheel says <strong>{winner.title}</strong>.
          </>
        )}
      </p>
      {!winner && canSpin && (
        <button type="button" className="button wide" onClick={onSpin} disabled={spinning}>
          {spinning ? "Spinning…" : "Spin the wheel"}
        </button>
      )}
      {!winner && !canSpin && <p className="quiet">The host can spin the wheel to decide.</p>}
      {failed && (
        <p className="error" role="alert">
          The wheel is stuck. Check your connection and try again.
        </p>
      )}
    </section>
  );
}
