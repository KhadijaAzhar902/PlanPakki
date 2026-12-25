"use client";

import { create } from "@/app/new/actions";
import { DetailsFields } from "./DetailsFields";
import { FormEnd } from "./FormEnd";
import { OptionList } from "./OptionList";
import { useKeepForm } from "./useKeepForm";

export function CreateForm({ today }: { today: string }) {
  const { state, pending, form } = useKeepForm(create, { errors: {} });
  const { input, errors } = state;
  return (
    <form {...form} className="stack">
      <DetailsFields values={input} errors={errors} />
      <OptionList values={input?.options} errors={errors} today={today} />
      <FormEnd errors={errors} pending={pending} label="Make the plan" busy="Making your plan…" />
    </form>
  );
}
