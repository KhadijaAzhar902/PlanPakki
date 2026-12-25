const ANIMALS = "🦁 🦚 🐪 🦜 🐐 🐆 🦊 🐢 🦉 🐬 🐘 🐝 🦋 🐧 🐿️ 🦩 🐨 🐸 🦄 🐙".split(" ");

/** An animal that always belongs to the same name, whatever its upper and lower case. */
export function animalOf(name: string): string {
  let hash = 0;
  for (const letter of name.toLocaleLowerCase("en")) {
    hash = (hash * 31 + (letter.codePointAt(0) ?? 0)) % 1_000_003;
  }
  return ANIMALS[hash % ANIMALS.length] ?? "🦁";
}
