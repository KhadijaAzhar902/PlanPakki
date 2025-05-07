"use client";

import { create } from "@/app/new/actions";
import { LIMITS } from "@/lib/validate";
import { Field } from "./Field";
import { OptionList } from "./OptionList";
import { useKeepForm } from "./useKeepForm";

export function CreateForm({ today }: { today: string }) {
  const { state, pending, form } = useKeepForm(create, { errors: {} });
  const { input, errors } = state;
  return (
    <form {...form} className="stack">
      <Field
        label="Name of the plan"
        name="title"
        defaultValue={input?.title}
        error={errors.title}
        maxLength={LIMITS.title}
        placeholder="Eid ka teesra din"
      />
      <Field
        label="Your name"
        name="hostName"
        defaultValue={input?.hostName}
        error={errors.hostName}
        maxLength={LIMITS.name}
        autoComplete="given-name"
      />
      <Field
        label="Note for friends (optional)"
        name="note"
        defaultValue={input?.note}
        error={errors.note}
        maxLength={LIMITS.note}
        placeholder="I have space for three in the car"
      />
      <OptionList values={input?.options} errors={errors} today={today} />
      {errors.form && (
        <p className="error" role="alert">
          {errors.form}
        </p>
      )}
      <button type="submit" className="button" disabled={pending}>
        {pending ? "Making your plan…" : "Make the plan"}
      </button>
    </form>
  );
}
