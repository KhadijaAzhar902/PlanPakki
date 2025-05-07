/** The title without emoji, or null when the preview picture cannot draw its letters. */
export function drawableTitle(title: string): string | null {
  const clean = title
    .replace(/\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  return /^[\p{Script=Latin}\p{Nd}\p{P}\p{Zs}+=|~^`$<>]+$/u.test(clean) ? clean : null;
}
