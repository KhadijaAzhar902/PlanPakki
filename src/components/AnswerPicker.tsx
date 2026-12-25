import type { Answer } from "@/lib/answers";
import styles from "./AnswerPicker.module.css";

const CHOICES: { answer: Answer; label: string }[] = [
  { answer: "yes", label: "Yes" },
  { answer: "maybe", label: "Maybe" },
  { answer: "no", label: "No" },
];

type Props = { optionId: string; title: string; value?: string };

export function AnswerPicker({ optionId, title, value }: Props) {
  return (
    <div className={styles.picker} role="radiogroup" aria-label={`Does ${title} work for you?`}>
      {CHOICES.map(({ answer, label }) => (
        <label key={answer} data-answer={answer}>
          <input
            type="radio"
            name={`answer.${optionId}`}
            value={answer}
            defaultChecked={value === answer}
          />
          {label}
        </label>
      ))}
    </div>
  );
}
