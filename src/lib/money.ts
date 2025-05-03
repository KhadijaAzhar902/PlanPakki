const rupees = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Costs are whole rupees everywhere: 1500 becomes "Rs 1,500". */
export function formatPkr(amount: number): string {
  return amount === 0 ? "Free" : `Rs ${rupees.format(amount)}`;
}
