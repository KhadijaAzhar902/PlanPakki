"use client";

import { saveOption } from "@/app/p/[slug]/manage/actions";
import type { Idea } from "@/lib/ideas";
import type { Option } from "@/lib/plans";
import { FormEnd } from "./FormEnd";
import { OptionFields } from "./OptionFields";
import { useKeepForm } from "./useKeepForm";

type Props = { slug: string; today: string; option?: Option; idea?: Idea };

/** Changes the given option, or adds a new one. */
export function OptionForm({ slug, today, option, idea }: Props) {
  const { state, pending, form } = useKeepForm(saveOption, { errors: {} });
  const current = option && { ...option, cost: String(option.cost) };
  return (
    <form {...form} className="stack">
      <input type="hidden" name="slug" value={slug} />
      {idea && <input type="hidden" name="idea" value={idea.id} />}
      {option && <input type="hidden" name="option" value={option.id} />}
      <OptionFields values={state.input ?? current ?? idea} errors={state.errors} today={today} />
      {option && <p className="hint">With a new date or time, friends have to answer again.</p>}
      <FormEnd
        errors={state.errors}
        pending={pending}
        label={option ? "Save this option" : "Add this option"}
        done={state.saved && "Saved."}
      />
    </form>
  );
}
