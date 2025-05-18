"use client";

import { useState } from "react";
import type { Language } from "@/lib/whatsapp";
import { ShareElsewhere } from "./ShareElsewhere";
import { WhatsAppLink } from "./WhatsAppLink";

const LANGUAGES: Record<Language, string> = { en: "English", ur: "Roman Urdu" };

/** The message about the confirmed plan, in the language of the group chat. */
export function ShareMessage({ texts }: { texts: Record<Language, string> }) {
  const [language, setLanguage] = useState<Language>("en");
  const other = language === "en" ? "ur" : "en";
  return (
    <section className="stack" aria-label="Share the plan">
      <p className="message">{texts[language]}</p>
      <WhatsAppLink text={texts[language]}>Share on WhatsApp</WhatsAppLink>
      <ShareElsewhere text={texts[language]} />
      <button type="button" className="button plain" onClick={() => setLanguage(other)}>
        Write it in {LANGUAGES[other]}
      </button>
    </section>
  );
}
