import type { ReactNode } from "react";
import { formatDate, formatTime } from "@/lib/dates";
import { KINDS } from "@/lib/kinds";
import { formatPkr } from "@/lib/money";
import type { NewOption } from "@/lib/validate";
import styles from "./Ticket.module.css";

type Props = { option: NewOption; badge?: string; children?: ReactNode };

export function Ticket({ option, badge, children }: Props) {
  return (
    <article className={styles.ticket}>
      <div className={styles.stub}>
        <span role="img" aria-label={KINDS[option.kind].label}>
          {KINDS[option.kind].emoji}
        </span>
      </div>
      <div className={styles.body}>
        {badge && <p className={styles.badge}>{badge}</p>}
        <h3>{option.title}</h3>
        {option.place && <p>{option.place}</p>}
        <p className={styles.facts}>
          <span>
            {formatDate(option.date)}, {formatTime(option.time)}
          </span>
          <span>
            {formatPkr(option.cost)}
            {option.cost > 0 && <span className="quiet"> each</span>}
          </span>
        </p>
        {children}
      </div>
    </article>
  );
}
