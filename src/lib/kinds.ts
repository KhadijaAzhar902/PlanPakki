export const KINDS = {
  food: { emoji: "🍛", label: "Food" },
  chai: { emoji: "☕", label: "Chai" },
  movie: { emoji: "🎬", label: "Movie" },
  sports: { emoji: "🏏", label: "Sports" },
  games: { emoji: "🎳", label: "Games" },
  outdoors: { emoji: "⛰️", label: "Outdoors" },
  beach: { emoji: "🏖️", label: "Beach" },
  music: { emoji: "🎶", label: "Music" },
  shopping: { emoji: "🛍️", label: "Shopping" },
  other: { emoji: "✨", label: "Other" },
} as const;

export type Kind = keyof typeof KINDS;

export function isKind(text: string): text is Kind {
  return Object.hasOwn(KINDS, text);
}
