"use client";

import { useState } from "react";

export function ShareElsewhere({ text }: { text: string }) {
  const [message, setMessage] = useState("");

  async function share() {
    setMessage("");
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        setMessage("Copied. Paste it wherever your group talks.");
      }
    } catch (error) {
      // Closing the share menu is not a mistake
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage("Your browser does not allow this. Select the message above and copy it.");
    }
  }

  return (
    <>
      <button type="button" className="button plain" onClick={share}>
        Share another way
      </button>
      <p role="status" className="status">
        {message}
      </p>
    </>
  );
}
