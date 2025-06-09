const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const PAKISTAN_OFFSET = 5 * 60 * 60 * 1000;

/** Is this a real calendar date written as 2027-05-09? */
export function isDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const time = Date.parse(`${text}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
}

/** Is this a time written as 19:30? */
export function isTime(text: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
}

/** "2027-05-09" becomes "Sun 9 May". */
export function formatDate(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  return `${days[day.getUTCDay()]} ${day.getUTCDate()} ${months[day.getUTCMonth()]}`;
}

/** "19:30" becomes "7:30 pm". */
export function formatTime(time: string): string {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "am" : "pm"}`;
}

/** Today's date in Pakistan, wherever the server is. Pakistan has no daylight saving time. */
export function today(now = Date.now()): string {
  return new Date(now + PAKISTAN_OFFSET).toISOString().slice(0, 10);
}

const urduDays = ["Itwar", "Peer", "Mangal", "Budh", "Jumerat", "Juma", "Hafta"];

/** "2027-05-09" becomes "Itwar 9 May". */
export function formatDateUrdu(date: string): string {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return `${urduDays[day]} ${formatDate(date).split(" ").slice(1).join(" ")}`;
}

/** "19:30" becomes "shaam 7:30 baje". */
export function formatTimeUrdu(time: string): string {
  const hour = Number(time.slice(0, 2));
  const part =
    hour < 4 || hour >= 20 ? "raat" : hour < 12 ? "subah" : hour < 16 ? "dopahar" : "shaam";
  return `${part} ${formatTime(time).split(" ")[0]} baje`;
}

/** The next Friday, Saturday and Sunday, starting with today. */
export function comingWeekend(from: string): string[] {
  const start = Date.parse(`${from}T00:00:00Z`);
  return Array.from({ length: 7 }, (_, index) => new Date(start + index * 24 * 60 * 60 * 1000))
    .filter((day) => [5, 6, 0].includes(day.getUTCDay()))
    .map((day) => day.toISOString().slice(0, 10));
}
