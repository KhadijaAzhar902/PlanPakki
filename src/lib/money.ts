const rupees = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Costs are whole rupees everywhere: 1500 becomes "Rs 1,500". */
export function formatPkr(amount: number): string {
  return amount === 0 ? "Free" : `Rs ${rupees.format(amount)}`;
}

/** Reads "1500", "Rs. 1,500", "1500/-", "2.5k" or "free". Returns null when it is not clear. */
export function parsePkr(text: string): number | null {
  const clean = text
    .trim()
    .toLowerCase()
    .replace(/^(rs\.?|pkr)\s*/, "")
    .replace(/\s*(\/-|rs\.?|pkr)$/, "");
  if (clean === "free") return 0;
  if (/^(\d{1,9}|\d{1,3}(,\d{2,3})+)$/.test(clean)) return Number(clean.replaceAll(",", ""));
  const thousands = clean.match(/^(\d{1,4})(?:\.(\d))?\s*k$/);
  if (thousands) return Number(thousands[1]) * 1000 + Number(thousands[2] ?? 0) * 100;
  return null;
}
