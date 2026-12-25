"use client";

import { useRef, useState } from "react";

type Props = { label: string; url: string };

export function CopyLink({ label, url }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Copied");
    } catch {
      // Not allowed on plain http or in some in-app browsers
      input.current?.select();
      setMessage("Press and hold the link to copy it");
    }
  }

  return (
    <div className="copy">
      <input
        ref={input}
        readOnly
        value={url}
        aria-label={label}
        onFocus={(event) => event.currentTarget.select()}
      />
      <button type="button" className="button plain" onClick={copy}>
        Copy
      </button>
      <p role="status">{message}</p>
    </div>
  );
}
