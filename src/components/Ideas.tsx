"use client";

import { suggest } from "@/app/p/[slug]/actions";
import type { Idea } from "@/lib/ideas";
import { LIMITS } from "@/lib/validate";
import { Field } from "./Field";
import { FormEnd } from "./FormEnd";
import { useKeepForm } from "./useKeepForm";

function IdeaForm({ slug }: { slug: string }) {
  const { state, pending, form } = useKeepForm(suggest, { errors: {} });
  return (
    <form {...form} className="stack">
      <input type="hidden" name="slug" value={slug} />
      <Field
        label="Your idea"
        name="title"
        defaultValue={state.input?.title}
        error={state.errors.title}
        maxLength={LIMITS.title}
        placeholder="Karting"
      />
      <Field
        label="Where (optional)"
        name="place"
        defaultValue={state.input?.place}
        error={state.errors.place}
        maxLength={LIMITS.place}
      />
      <FormEnd errors={state.errors} pending={pending} label="Suggest it" />
    </form>
  );
}

type Props = { slug: string; ideas: Idea[]; canSuggest: boolean; me?: string };

export function Ideas({ slug, ideas, canSuggest, me }: Props) {
  if (!canSuggest && ideas.length === 0) return null;
  return (
    <section className="stack">
      <h2>Other ideas</h2>
      {ideas.length > 0 && (
        <ul className="rows">
          {ideas.map((idea) => (
            <li key={idea.id}>
              <span>
                <strong>{idea.title}</strong>
                {idea.place && `, ${idea.place}`} <span className="quiet">from {idea.from}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {canSuggest && ideas.length < LIMITS.ideas && (
        <details className="fold">
          <summary>Suggest something else</summary>
          {/* The key empties my form once my idea is in the list, but not when others have one */}
          <IdeaForm key={ideas.filter((idea) => idea.from === me).length} slug={slug} />
        </details>
      )}
    </section>
  );
}
