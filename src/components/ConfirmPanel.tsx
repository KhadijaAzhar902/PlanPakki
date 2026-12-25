import { confirm } from "@/app/p/[slug]/actions";
import type { Option } from "@/lib/plans";
import { SubmitButton } from "./SubmitButton";

type Props = { slug: string; options: Option[]; favourite?: Option };

export function ConfirmPanel({ slug, options, favourite }: Props) {
  const others = options.filter((option) => option !== favourite);
  const button = (option: Option, plain = false) => (
    <form key={option.id} action={confirm}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="option" value={option.id} />
      <SubmitButton plain={plain}>Confirm {option.title}</SubmitButton>
    </form>
  );
  return (
    <section className="panel">
      <h2>Make it pakka</h2>
      <p>Voting ends when you confirm.</p>
      {favourite && button(favourite)}
      <details>
        <summary>{favourite ? "Choose another option" : "Choose without a clear winner"}</summary>
        <div className="stack">{others.map((option) => button(option, true))}</div>
      </details>
    </section>
  );
}
