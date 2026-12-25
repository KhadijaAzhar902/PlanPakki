"use client";

import { useRef, useState } from "react";
import { type Errors, LIMITS, type OptionInput } from "@/lib/validate";
import { OptionFields } from "./OptionFields";
import styles from "./OptionList.module.css";

type Props = { values?: OptionInput[]; errors: Errors; today: string };

export function OptionList({ values = [], errors, today }: Props) {
  const nextKey = useRef(Math.max(2, values.length));
  const [keys, setKeys] = useState(() => Array.from({ length: nextKey.current }, (_, i) => i));
  // Errors belong to row numbers, so they no longer fit once a row has been removed
  const [outdated, setOutdated] = useState<Errors>();
  const shown = errors === outdated ? {} : errors;

  function add() {
    setKeys([...keys, nextKey.current++]);
  }

  function remove(key: number) {
    setKeys(keys.filter((other) => other !== key));
    setOutdated(errors);
  }

  return (
    <div className="stack">
      {keys.map((key, index) => (
        <fieldset key={key} className={styles.option}>
          <legend>Option {index + 1}</legend>
          <OptionFields
            prefix={`options.${index}.`}
            values={values[key]}
            errors={shown}
            today={today}
          />
          {keys.length > 2 && (
            <button type="button" className={styles.remove} onClick={() => remove(key)}>
              Remove option {index + 1}
            </button>
          )}
        </fieldset>
      ))}
      {errors.options && (
        <p className="error" role="alert">
          {errors.options}
        </p>
      )}
      {keys.length < LIMITS.options && (
        <button type="button" className="button plain" onClick={add}>
          Add another option
        </button>
      )}
    </div>
  );
}
