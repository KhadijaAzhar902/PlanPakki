"use client";

import { type CSSProperties, useEffect, useState } from "react";
import styles from "./Confetti.module.css";

type Piece = { id: number; left: string; delay: string; time: string; turn: string };

function makePieces(): Piece[] {
  return Array.from({ length: 44 }, (_, id) => ({
    id,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 0.9}s`,
    time: `${2.2 + Math.random() * 1.6}s`,
    turn: `${Math.round(Math.random() * 1080 - 540)}deg`,
  }));
}

/** Falls once per device for each decision. */
export function Confetti({ decision }: { decision: string }) {
  const [pieces, setPieces] = useState<Piece[]>([]);

  useEffect(() => {
    try {
      const key = `confetti-${decision}`;
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "seen");
    } catch {
      // Storage can be blocked. Seeing confetti twice does no harm.
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPieces(makePieces());
    const timer = setTimeout(() => setPieces([]), 5000);
    return () => clearTimeout(timer);
  }, [decision]);

  return (
    <div className={styles.sky} aria-hidden="true">
      {pieces.map(({ id, left, delay, time, turn }) => (
        <i
          key={id}
          style={
            {
              left,
              animationDelay: delay,
              animationDuration: time,
              "--turn": turn,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
