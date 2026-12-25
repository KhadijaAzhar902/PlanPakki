import { ANSWERS, type Answers, type NewVote } from "./answers";
import { isDate, isTime, today } from "./dates";
import { isKind, type Kind } from "./kinds";
import { parsePkr } from "./money";

export const LIMITS = {
  options: 8,
  voters: 50,
  ideas: 20,
  comments: 200,
  comment: 300,
  title: 80,
  name: 40,
  note: 300,
  place: 120,
  cost: 1_000_000,
};

/** What someone typed, before any checks. */
export type OptionInput = Record<"kind" | "title" | "place" | "date" | "time" | "cost", string>;
export type Details = {
  title: string;
  hostName: string;
  note: string;
  /** The last day to vote, or empty when voting has no end. */
  lastDay: string;
};
export type PlanInput = Details & { options: OptionInput[] };

/** What is safe to save. */
export type NewOption = {
  kind: Kind;
  title: string;
  place: string;
  date: string;
  time: string;
  cost: number;
};
export type NewPlan = Details & { options: NewOption[] };

/** Messages by field name, such as "title" or "options.0.date". */
export type Errors = Record<string, string>;
export type Checked<T> = { ok: true; value: T } | { ok: false; errors: Errors };

/** One line of text without invisible characters that could disguise it. */
export function cleanLine(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[\p{Cc}\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function text(errors: Errors, field: string, value: string, max: number, missing?: string): string {
  const clean = cleanLine(value);
  if (!clean && missing) errors[field] = missing;
  if (clean.length > max) errors[field] = `Keep this under ${max} letters.`;
  return clean;
}

export function isBlank(option: OptionInput): boolean {
  return ![option.title, option.place, option.date, option.time, option.cost].some((v) => v.trim());
}

/** Reads an amount per person. Returns a message when it cannot be used. */
export function checkCost(input: string): number | string {
  const cost = parsePkr(input);
  if (cost === null) return "Write an amount like 1500, or 0 if it is free.";
  return cost > LIMITS.cost ? "That is too much for one person." : cost;
}

export function checkOption(input: OptionInput, now?: number): Checked<NewOption> {
  const errors: Errors = {};
  const title = text(errors, "title", input.title, LIMITS.title, "What would you do?");
  const place = text(errors, "place", input.place, LIMITS.place);
  const kind = isKind(input.kind) ? input.kind : "other";
  if (!isDate(input.date)) errors.date = "Pick a date.";
  else if (input.date < today(now)) errors.date = "This date has already passed.";
  if (!isTime(input.time)) errors.time = "Pick a time.";
  const cost = checkCost(input.cost);
  if (typeof cost === "string") errors.cost = cost;
  if (Object.keys(errors).length > 0 || typeof cost === "string") return { ok: false, errors };
  return { ok: true, value: { kind, title, place, date: input.date, time: input.time, cost } };
}

export function checkDetails(input: Details): Checked<Details> {
  const errors: Errors = {};
  const title = text(errors, "title", input.title, LIMITS.title, "Give your plan a name.");
  const hostName = text(
    errors,
    "hostName",
    input.hostName,
    LIMITS.name,
    "Tell friends who you are.",
  );
  const note = text(errors, "note", input.note, LIMITS.note);
  const lastDay = input.lastDay.trim();
  if (lastDay && !isDate(lastDay)) errors.lastDay = "Pick a date, or leave this empty.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { title, hostName, note, lastDay } };
}

export function checkPlan(input: PlanInput, now?: number): Checked<NewPlan> {
  const details = checkDetails(input);
  const errors: Errors = details.ok ? {} : { ...details.errors };
  const options: NewOption[] = [];
  let filled = 0;
  for (const [index, option] of input.options.entries()) {
    if (isBlank(option)) continue;
    filled++;
    const checked = checkOption(option, now);
    if (checked.ok) options.push(checked.value);
    else {
      for (const [field, message] of Object.entries(checked.errors)) {
        errors[`options.${index}.${field}`] = message;
      }
    }
  }
  if (filled < 2) errors.options = "Add at least two options, so there is something to vote on.";
  if (filled > LIMITS.options) errors.options = `Keep it to ${LIMITS.options} options.`;
  if (!details.ok || Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { ...details.value, options } };
}

export type IdeaInput = { title: string; place: string };

export function checkIdea(input: IdeaInput): Checked<IdeaInput> {
  const errors: Errors = {};
  const title = text(errors, "title", input.title, LIMITS.title, "What is your idea?");
  const place = text(errors, "place", input.place, LIMITS.place);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { title, place } };
}

export type VoteInput = { name: string; answers: Record<string, string> };

export function checkVote(input: VoteInput, optionIds: string[]): Checked<NewVote> {
  const errors: Errors = {};
  const name = text(errors, "name", input.name, LIMITS.name, "Write your name.");
  const answers: Answers = {};
  for (const id of optionIds) answers[id] = ANSWERS.find((a) => a === input.answers[id]) ?? "no";
  if (!optionIds.some((id) => input.answers[id])) errors.answers = "Answer at least one option.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, answers } };
}
