import Link from "next/link";
import type { Plan } from "@/lib/plans";
import { inviteText } from "@/lib/whatsapp";
import { CopyLink } from "./CopyLink";
import { WhatsAppLink } from "./WhatsAppLink";

type Props = { plan: Plan; url: string; token: string; ideas: number };

/** For the host while people are voting. The token must not reach anybody else. */
export function InvitePanel({ plan, url, token, ideas }: Props) {
  return (
    <section className="panel">
      <h2>Get your friends to vote</h2>
      <p>Anyone with this link can vote. They do not need an account.</p>
      <WhatsAppLink text={inviteText(plan, url)}>Invite on WhatsApp</WhatsAppLink>
      <CopyLink label="Link for friends" url={url} />
      <Link href={`/p/${plan.slug}/manage`}>
        Change something in this plan
        {ideas > 0 && ` (new ideas: ${ideas})`}
      </Link>
      <details>
        <summary>Manage this plan from another device</summary>
        <p>Keep this link to yourself. Whoever opens it can decide the plan.</p>
        <CopyLink label="Your private host link" url={`${url}/host#${token}`} />
      </details>
    </section>
  );
}
