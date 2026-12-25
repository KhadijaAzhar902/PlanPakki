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

export function confirmedText(plan: { title: string }, option: NewOption, url: string): string {
  return [
    `✅ *${plan.title}: plan pakki!*`,
    "",
    `${KINDS[option.kind].emoji} ${option.title}`,
    option.place && `📍 ${option.place}`,
    `🗓️ ${formatDate(option.date)}, ${formatTime(option.time)}`,
    `💸 ${option.cost > 0 ? `About ${formatPkr(option.cost)} each` : "Free"}`,
    "",
    url,
  ]
    .filter((line, index) => line || index === 1 || index === 6)
    .join("\n");
}
