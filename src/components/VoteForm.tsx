"use client";

import { vote } from "@/app/p/[slug]/actions";
import type { Voter } from "@/lib/answers";
import type { Option } from "@/lib/plans";
import type { Result } from "@/lib/tally";
import { LIMITS } from "@/lib/validate";
import { AnswerPicker } from "./AnswerPicker";
import { Field } from "./Field";
import { FormEnd } from "./FormEnd";
import { Results } from "./Results";
import { Ticket } from "./Ticket";
import { useKeepForm } from "./useKeepForm";

type Props = {
  slug: string;
  options: Option[];
  results: Map<string, Result>;
  leaders: Option[];
  voters: number;
  mine?: Voter;
  name?: string;
};

export function VoteForm({ slug, options, results, leaders, voters, mine, name }: Props) {
  const badge = leaders.length > 1 ? "Tied" : "Winning";
  const { state, pending, form } = useKeepForm(vote, { errors: {} });
  const { input, errors, saved } = state;
  return (
    <form {...form} className="stack">
      <input type="hidden" name="slug" value={slug} />
      {options.map((option) => (
        <Ticket
          key={option.id}
          option={option}
          badge={leaders.some((leader) => leader.id === option.id) ? badge : undefined}
        >
          {mine && !mine.answers[option.id] && (
            <p>
              <strong>This one is new. Does it work for you?</strong>
            </p>
          )}
          <Results result={results.get(option.id)} voters={voters} />
          <AnswerPicker
            optionId={option.id}
            title={option.title}
            value={(input ?? mine)?.answers[option.id]}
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
        defaultValue={input?.name ?? mine?.name ?? name}
        error={errors.name}
        maxLength={LIMITS.name}
        autoComplete="given-name"
      />
      <FormEnd
        errors={errors}
        pending={pending}
        label={mine ? "Update my vote" : "Save my vote"}
        done={saved && "Your vote is in. You can change it here any time."}
      />
    </form>
  );
}
