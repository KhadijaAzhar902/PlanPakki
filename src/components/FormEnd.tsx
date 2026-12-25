import type { Errors } from "@/lib/validate";

type Props = {
  errors: Errors;
  pending: boolean;
  label: string;
  busy?: string;
  /** What to say once it worked. */
  done?: string | false;
};

/** The button of a form, with whatever has to be said about the form as a whole. */
export function FormEnd({ errors, pending, label, busy = "Saving…", done }: Props) {
  return (
    <>
      {errors.form && (
        <p className="error" role="alert">
          {errors.form}
        </p>
      )}
      <button type="submit" className="button" disabled={pending}>
        {pending ? busy : label}
      </button>
      <p role="status" className="status">
        {!pending && done}
      </p>
    </>
  );
}
