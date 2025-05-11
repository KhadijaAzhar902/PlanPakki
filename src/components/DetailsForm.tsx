"use client";

import { saveDetails } from "@/app/p/[slug]/manage/actions";
import type { Plan } from "@/lib/plans";
import { DetailsFields } from "./DetailsFields";
import { FormEnd } from "./FormEnd";
import { useKeepForm } from "./useKeepForm";

export function DetailsForm({ plan }: { plan: Plan }) {
  const { state, pending, form } = useKeepForm(saveDetails, { errors: {} });
  return (
    <form {...form} className="stack">
      <input type="hidden" name="slug" value={plan.slug} />
      <DetailsFields values={state.input ?? plan} errors={state.errors} />
      <FormEnd
        errors={state.errors}
        pending={pending}
        label="Save the details"
        done={state.saved && "Saved."}
      />
    </form>
  );
}
