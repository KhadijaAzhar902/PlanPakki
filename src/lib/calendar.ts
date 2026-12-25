import { KINDS } from "./kinds";
import type { NewOption } from "./validate";

const HOUR = 60 * 60 * 1000;

/** The moment something starts. Plans are made in Pakistani time, which is always UTC+5. */
export function startOf(option: { date: string; time: string }): number {
  return Date.parse(`${option.date}T${option.time}:00+05:00`);
}

/** 20270508T130000Z */
function stamp(time: number): string {
  return new Date(time).toISOString().replace(/[-:]|\.\d+/g, "");
}

function quote(text: string): string {
  return text.replace(/[\\;,]/g, "\\$&").replaceAll("\n", "\\n");
}

/** Calendar lines may hold 75 bytes. Longer ones continue on the next line after a space. */
function fold(line: string): string {
  const parts = [""];
  let bytes = 0;
  for (const letter of line) {
    const size = Buffer.byteLength(letter);
    if (bytes + size > 74) {
      parts.push("");
      bytes = 0;
    }
    parts[parts.length - 1] += letter;
    bytes += size;
  }
  return parts.join("\r\n ");
}

export function calendarFile(
  plan: { id: string; title: string },
  option: NewOption,
  url: string,
  now = Date.now(),
): string {
  const start = startOf(option);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Plan Pakki//EN",
    "BEGIN:VEVENT",
    `UID:${plan.id}@planpakki`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(start + 2 * HOUR)}`,
    `SUMMARY:${quote(`${KINDS[option.kind].emoji} ${option.title}`)}`,
    ...(option.place ? [`LOCATION:${quote(option.place)}`] : []),
    `DESCRIPTION:${quote(`${plan.title}\n${url}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}

export function googleCalendarUrl(plan: { title: string }, option: NewOption, url: string): string {
  const start = startOf(option);
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: `${KINDS[option.kind].emoji} ${option.title}`,
    dates: `${stamp(start)}/${stamp(start + 2 * HOUR)}`,
    details: `${plan.title}\n${url}`,
    location: option.place,
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}
