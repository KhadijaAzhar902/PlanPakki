"use client";

import { create } from "@/app/new/actions";
import type { PlanInput } from "@/lib/validate";
import { DetailsFields } from "./DetailsFields";
import { FormEnd } from "./FormEnd";
import { OptionList } from "./OptionList";
import { useKeepForm } from "./useKeepForm";

export function CreateForm({ today, start }: { today: string; start?: PlanInput }) {
  const { state, pending, form } = useKeepForm(create, { errors: {} });
  const { input = start, errors } = state;
  return (
    <form {...form} className="stack">
      <DetailsFields values={input} errors={errors} />
      <OptionList values={input?.options} errors={errors} today={today} />
      <FormEnd errors={errors} pending={pending} label="Make the plan" busy="Making your plan…" />
    </form>
  );
}
