"use client";

import { vote } from "@/app/p/[slug]/actions";
import type { Option } from "@/lib/plans";
import type { Result } from "@/lib/tally";
import { LIMITS } from "@/lib/validate";
import { AnswerPicker } from "./AnswerPicker";
import { Field } from "./Field";
import { Results } from "./Results";
import { Ticket } from "./Ticket";
import { useKeepForm } from "./useKeepForm";

type Props = {
  slug: string;
  options: Option[];
  results: Map<string, Result>;
  voters: number;
  name?: string;
};

export function VoteForm({ slug, options, results, voters, name }: Props) {
  const { state, pending, form } = useKeepForm(vote, { errors: {} });
  const { input, errors, saved } = state;
  return (
    <form {...form} className="stack">
      <input type="hidden" name="slug" value={slug} />
      {options.map((option) => (
        <Ticket key={option.id} option={option}>
          <Results result={results.get(option.id)} voters={voters} />
          <AnswerPicker
            optionId={option.id}
            title={option.title}
            value={input?.answers[option.id]}
          />
        </Ticket>
      ))}
      <p className="hint">Anything you leave blank counts as a no.</p>
      {errors.answers && (
        <p className="error" role="alert">
          {errors.answers}
        </p>
      )}
      <Field
        label="Your name"
        name="name"
        defaultValue={input?.name ?? name}
        error={errors.name}
        maxLength={LIMITS.name}
        autoComplete="given-name"
      />
      <button type="submit" className="button" disabled={pending}>
        {pending ? "Saving…" : "Save my vote"}
      </button>
      <p role="status">{saved && "Your vote is in."}</p>
    </form>
  );
}
