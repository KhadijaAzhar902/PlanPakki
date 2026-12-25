import { type Details, LIMITS, type OptionInput, type PlanInput, type VoteInput } from "./validate";

/** Form values can also be files, so anything that is not text counts as empty. */
export function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

export function readOption(form: FormData, prefix = ""): OptionInput {
  return {
    kind: field(form, `${prefix}kind`),
    title: field(form, `${prefix}title`),
    place: field(form, `${prefix}place`),
    date: field(form, `${prefix}date`),
    time: field(form, `${prefix}time`),
    cost: field(form, `${prefix}cost`),
  };
}

export function readDetails(form: FormData): Details {
  return {
    title: field(form, "title"),
    hostName: field(form, "hostName"),
    note: field(form, "note"),
    lastDay: field(form, "lastDay"),
  };
}

export function readPlan(form: FormData): PlanInput {
  const options: OptionInput[] = [];
  // One more than allowed, so that too many options are noticed and not silently dropped
  for (let index = 0; index <= LIMITS.options; index++) {
    if (form.has(`options.${index}.title`)) options.push(readOption(form, `options.${index}.`));
  }
  return { ...readDetails(form), options };
}

export function readVote(form: FormData, optionIds: string[]): VoteInput {
  return {
    name: field(form, "name"),
    answers: Object.fromEntries(optionIds.map((id) => [id, field(form, `answer.${id}`)])),
  };
}
