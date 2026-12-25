import type { ReactNode } from "react";
import { whatsappUrl } from "@/lib/whatsapp";

type Props = { text: string; children: ReactNode };

export function WhatsAppLink({ text, children }: Props) {
  return (
    <a
      className="button whatsapp"
      href={whatsappUrl(text)}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}
