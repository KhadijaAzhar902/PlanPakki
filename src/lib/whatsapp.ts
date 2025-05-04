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
