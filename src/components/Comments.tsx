"use client";

import { comment, dropComment } from "@/app/p/[slug]/actions";
import type { Comment } from "@/lib/comments";
import { LIMITS } from "@/lib/validate";
import { Field } from "./Field";
import { FormEnd } from "./FormEnd";
import { Friend } from "./Friend";
import { RemoveButton } from "./RemoveButton";
import { useKeepForm } from "./useKeepForm";

function CommentForm({ slug }: { slug: string }) {
  const { state, pending, form } = useKeepForm(comment, { errors: {} });
  return (
    <form {...form} className="stack">
      <input type="hidden" name="slug" value={slug} />
      <Field
        label="Say something to the group"
        name="text"
        defaultValue={state.text}
        error={state.errors.text}
        maxLength={LIMITS.comment}
        placeholder="Who has space in the car?"
      />
      <FormEnd errors={state.errors} pending={pending} label="Send" busy="Sending…" />
    </form>
  );
}

type Props = { slug: string; comments: Comment[]; voterId: string | null; host: boolean };

export function Comments({ slug, comments, voterId, host }: Props) {
  if (!voterId && comments.length === 0) return null;
  // Counting my own comments empties my form after sending, but not when somebody else writes
  const mine = comments.filter((one) => one.voterId === voterId).length;
  return (
    <section className="stack">
      <h2>Comments</h2>
      {comments.length > 0 && (
        <ul className="rows">
          {comments.map((one) => (
            <li key={one.id}>
              <span>
                <strong>
                  <Friend name={one.from} />
                </strong>{" "}
                {one.text}
              </span>
              {(host || one.voterId === voterId) && (
                <form action={dropComment}>
                  <input type="hidden" name="slug" value={slug} />
                  <input type="hidden" name="comment" value={one.id} />
                  <RemoveButton label="Remove" question={`Remove “${one.text}”?`} />
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
      {voterId && <CommentForm key={mine} slug={slug} />}
    </section>
  );
}
