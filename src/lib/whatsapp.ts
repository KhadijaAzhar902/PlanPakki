import { formatDate, formatTime } from "./dates";
import { KINDS } from "./kinds";
import { formatPkr } from "./money";
import type { NewOption } from "./validate";

/** Opens WhatsApp with this text filled in. The sender still picks the chat and presses send. */
export function whatsappUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function inviteText(plan: { title: string; hostName: string }, url: string): string {
  return [
    `🎉 *${plan.title}*`,
    `${plan.hostName} is making a plan. Vote for what works for you, no sign-up needed:`,
    url,
  ].join("\n");
}

export type Coming = { yes: string[]; maybe: string[] };

export function confirmedText(
  plan: { title: string },
  option: NewOption,
  url: string,
  { yes, maybe }: Coming = { yes: [], maybe: [] },
): string {
  const facts = [
    `${KINDS[option.kind].emoji} ${option.title}`,
    option.place && `📍 ${option.place}`,
    `🗓️ ${formatDate(option.date)}, ${formatTime(option.time)}`,
    `💸 ${option.cost > 0 ? `About ${formatPkr(option.cost)} each` : "Free"}`,
    yes.length > 0 && `🙋 Coming: ${yes.join(", ")}`,
    maybe.length > 0 && `🤔 Maybe: ${maybe.join(", ")}`,
  ];
  return [`✅ *${plan.title}: plan pakki!*`, "", ...facts.filter(Boolean), "", url].join("\n");
}
