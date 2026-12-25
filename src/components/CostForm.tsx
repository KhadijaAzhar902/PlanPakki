"use client";

import { saveCost } from "@/app/p/[slug]/actions";
import { Field } from "./Field";
import { FormEnd } from "./FormEnd";
import { useKeepForm } from "./useKeepForm";

export function CostForm({ slug, finalCost }: { slug: string; finalCost: number | null }) {
  const { state, pending, form } = useKeepForm(saveCost, { errors: {} });
  return (
    <form {...form} className="stack">
      <input type="hidden" name="slug" value={slug} />
      <Field
        label="Real price per person in rupees"
        hint="Leave this empty to go back to the estimate."
        name="cost"
        inputMode="decimal"
        maxLength={16}
        defaultValue={state.cost ?? finalCost ?? ""}
        error={state.errors.cost}
      />
      <FormEnd
        errors={state.errors}
        pending={pending}
        label="Save the price"
        done={state.saved && "Saved."}
      />
    </form>
  );
}
