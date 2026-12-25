"use client";

import { saveOption } from "@/app/p/[slug]/manage/actions";
import { FormEnd } from "./FormEnd";
import { OptionFields } from "./OptionFields";
import { useKeepForm } from "./useKeepForm";

type Props = { slug: string; today: string };

export function OptionForm({ slug, today }: Props) {
  const { state, pending, form } = useKeepForm(saveOption, { errors: {} });
  return (
    <form {...form} className="stack">
      <input type="hidden" name="slug" value={slug} />
      <OptionFields values={state.input} errors={state.errors} today={today} />
      <FormEnd errors={state.errors} pending={pending} label="Add this option" />
    </form>
  );
}
