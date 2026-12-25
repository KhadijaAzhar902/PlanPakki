"use client";

import { comingWeekend, formatDate } from "@/lib/dates";
import styles from "./OptionFields.module.css";

/** Fills in the date field with this name in the same form. */
export function WeekendPicker({ field, today }: { field: string; today: string }) {
  return (
    <div className={styles.weekend}>
      {comingWeekend(today).map((date) => (
        <button
          key={date}
          type="button"
          onClick={(event) => {
            const input = event.currentTarget.form?.elements.namedItem(field);
            if (input instanceof HTMLInputElement) input.value = date;
          }}
        >
          {formatDate(date)}
        </button>
      ))}
    </div>
  );
}
