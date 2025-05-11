import { type Details, type Errors, LIMITS } from "@/lib/validate";
import { Field } from "./Field";

type Props = { values?: Partial<Details>; errors: Errors };

export function DetailsFields({ values, errors }: Props) {
  return (
    <>
      <Field
        label="Name of the plan"
        name="title"
        defaultValue={values?.title}
        error={errors.title}
        maxLength={LIMITS.title}
        placeholder="Eid ka teesra din"
      />
      <Field
        label="Your name"
        name="hostName"
        defaultValue={values?.hostName}
        error={errors.hostName}
        maxLength={LIMITS.name}
        autoComplete="given-name"
      />
      <Field
        label="Note for friends (optional)"
        name="note"
        defaultValue={values?.note}
        error={errors.note}
        maxLength={LIMITS.note}
        placeholder="I have space for three in the car"
      />
      <Field
        label="Last day to vote (optional)"
        name="lastDay"
        type="date"
        defaultValue={values?.lastDay}
        error={errors.lastDay}
      />
    </>
  );
}
