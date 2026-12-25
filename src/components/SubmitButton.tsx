"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** A button for small forms. It cannot be pressed twice while the server is working. */
export function SubmitButton({ plain, children }: { plain?: boolean; children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`button wide ${plain ? "plain" : ""}`} disabled={pending}>
      {children}
    </button>
  );
}
