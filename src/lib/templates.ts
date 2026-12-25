import type { Kind } from "./kinds";
import type { Plan } from "./plans";
import type { OptionInput, PlanInput } from "./validate";

type Template = { label: string; title: string; options: { kind: Kind; title: string }[] };

export const TEMPLATES: Record<string, Template> = {
  chai: {
    label: "☕ Chai night",
    title: "Chai and gupshup",
    options: [
      { kind: "chai", title: "Dhaba chai and paratha" },
      { kind: "food", title: "Late night rolls" },
    ],
  },
  cricket: {
    label: "🏏 Cricket",
    title: "Cricket match",
    options: [
      { kind: "sports", title: "Play indoor cricket" },
      { kind: "food", title: "Watch the match over biryani" },
    ],
  },
  movie: {
    label: "🎬 Movie night",
    title: "Movie night",
    options: [
      { kind: "movie", title: "Cinema" },
      { kind: "other", title: "Movie at home with popcorn" },
    ],
  },
  dayout: {
    label: "🏖️ Day out",
    title: "A day out of the city",
    options: [
      { kind: "beach", title: "Picnic at the beach" },
      { kind: "outdoors", title: "Hike and barbecue" },
    ],
  },
  dawat: {
    label: "🍛 Dawat",
    title: "Dawat",
    options: [
      { kind: "food", title: "One dish at my place" },
      { kind: "food", title: "Karahi on the highway" },
    ],
  },
};

const EMPTY: OptionInput = { kind: "food", title: "", place: "", date: "", time: "", cost: "" };

/** The start of a new plan, with only the dates, times and costs left to fill in. */
export function fromTemplate(name: string): PlanInput | undefined {
  if (!Object.hasOwn(TEMPLATES, name)) return undefined;
  const template = TEMPLATES[name];
  return (
    template && {
      title: template.title,
      hostName: "",
      note: "",
      lastDay: "",
      options: template.options.map((option) => ({ ...EMPTY, ...option })),
    }
  );
}

/** Copies an old plan. The dates are left empty, because they have passed. */
export function fromPlan(plan: Plan, hostName: string): PlanInput {
  return {
    title: plan.title,
    hostName,
    note: "",
    lastDay: "",
    options: plan.options.map(({ kind, title, place, time, cost }) => ({
      ...{ kind, title, place, time },
      ...{ date: "", cost: String(cost) },
    })),
  };
}
