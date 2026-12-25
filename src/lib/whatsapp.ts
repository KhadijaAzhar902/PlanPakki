import { formatDate, formatDateUrdu, formatTime, formatTimeUrdu } from "./dates";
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

export type Language = "en" | "ur";

const WORDS = {
  en: {
    when: (date: string, time: string) => `${formatDate(date)}, ${formatTime(time)}`,
    about: (amount: string) => `About ${amount} each`,
    exactly: (amount: string) => `${amount} each`,
    free: "Free",
    coming: "Coming",
    maybe: "Maybe",
  },
  ur: {
    when: (date: string, time: string) => `${formatDateUrdu(date)}, ${formatTimeUrdu(time)}`,
    about: (amount: string) => `Taqreeban ${amount} har banda`,
    exactly: (amount: string) => `${amount} har banda`,
    free: "Muft",
    coming: "Aa rahe hain",
    maybe: "Shayad",
  },
};

export function confirmedText(
  plan: { title: string },
  option: NewOption,
  { url, exact = false }: { url: string; exact?: boolean },
  { yes, maybe }: Coming = { yes: [], maybe: [] },
  language: Language = "en",
): string {
  const words = WORDS[language];
  const price = exact ? words.exactly : words.about;
  const facts = [
    `${KINDS[option.kind].emoji} ${option.title}`,
    option.place && `📍 ${option.place}`,
    `🗓️ ${words.when(option.date, option.time)}`,
    `💸 ${option.cost > 0 ? price(formatPkr(option.cost)) : words.free}`,
    yes.length > 0 && `🙋 ${words.coming}: ${yes.join(", ")}`,
    maybe.length > 0 && `🤔 ${words.maybe}: ${maybe.join(", ")}`,
  ];
  return [`✅ *${plan.title}: plan pakki!*`, "", ...facts.filter(Boolean), "", url].join("\n");
}

export function paymentText(
  plan: { title: string },
  names: string[],
  cost: number,
  language: Language,
): string {
  const amount = formatPkr(cost);
  return language === "ur"
    ? `💸 *${plan.title}*\n${names.join(", ")}: ${amount} har banda baqi hai. Bhejna mat bhoolna!`
    : `💸 *${plan.title}*\n${names.join(", ")}: ${amount} each is still open. Please send it soon!`;
}
