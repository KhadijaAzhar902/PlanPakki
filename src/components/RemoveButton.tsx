"use client";

import { useFormStatus } from "react-dom";

/** Asks before it removes something for good. */
export function RemoveButton({ label, question }: { label: string; question: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="remove"
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(question)) event.preventDefault();
      }}
    >
      {label}
    </button>
  );
}
