import { KINDS } from "@/lib/kinds";
import { type Errors, LIMITS, type OptionInput } from "@/lib/validate";
import { Field } from "./Field";
import styles from "./OptionFields.module.css";
import { WeekendPicker } from "./WeekendPicker";

type Props = { prefix?: string; values?: Partial<OptionInput>; errors: Errors; today: string };

/** The fields of one option. The prefix keeps several options apart in the same form. */
export function OptionFields({ prefix = "", values, errors, today }: Props) {
  const props = (name: keyof OptionInput) => ({
    name: prefix + name,
    defaultValue: values?.[name],
    error: errors[prefix + name],
  });
  return (
    <div className="stack">
      <div className={styles.kinds} role="radiogroup" aria-label="Kind of outing">
        {Object.entries(KINDS).map(([kind, { emoji, label }]) => (
          <label key={kind} className={styles.kind}>
            <input
              type="radio"
              name={`${prefix}kind`}
              value={kind}
              defaultChecked={kind === (values?.kind || "food")}
            />
            <span aria-hidden="true">{emoji}</span>
            {label}
          </label>
        ))}
      </div>
      <Field
        label="What"
        {...props("title")}
        maxLength={LIMITS.title}
        placeholder="Nihari at Javed"
      />
      <Field label="Where (optional)" {...props("place")} maxLength={LIMITS.place} />
      <div className={styles.pair}>
        <Field label="Date" {...props("date")} type="date" min={today} />
        <Field label="Time" {...props("time")} type="time" />
      </div>
      <WeekendPicker field={`${prefix}date`} today={today} />
      <Field
        label="Cost per person in rupees"
        hint="A guess is fine. Write 0 if it is free."
        {...props("cost")}
        inputMode="decimal"
        maxLength={16}
        placeholder="1500"
      />
    </div>
  );
}
