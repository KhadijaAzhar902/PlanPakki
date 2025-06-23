import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClosedVote } from "@/components/ClosedVote";
import { Comments } from "@/components/Comments";
import { ConfirmedPlan } from "@/components/ConfirmedPlan";
import { ConfirmPanel } from "@/components/ConfirmPanel";
import { CopyLink } from "@/components/CopyLink";
import { CostForm } from "@/components/CostForm";
import { Ideas } from "@/components/Ideas";
import { LiveUpdates } from "@/components/LiveUpdates";
import { Payments } from "@/components/Payments";
import { RemoveButton } from "@/components/RemoveButton";
import { Standing } from "@/components/Standing";
import { VoteForm } from "@/components/VoteForm";
import { VoteTable } from "@/components/VoteTable";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { Wheel } from "@/components/Wheel";
import { getComments } from "@/lib/comments";
import { formatDate, today } from "@/lib/dates";
import { getDb } from "@/lib/db";
import { getIdeas } from "@/lib/ideas";
import { getOrigin } from "@/lib/origin";
import { getPayers } from "@/lib/payments";
import { hostToken, loadPlan, voterId } from "@/lib/session";
import { getSpin } from "@/lib/spins";
import { countVotes, findLeaders } from "@/lib/tally";
import { planVersion } from "@/lib/version";
import { getVoters } from "@/lib/votes";
import { confirmedText, inviteText } from "@/lib/whatsapp";

import { reopen } from "./actions";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const plan = await loadPlan((await params).slug);
  if (!plan) return { title: "Plan not found" };
  const description = plan.confirmed
    ? `Plan pakki: ${plan.confirmed.title}, ${formatDate(plan.confirmed.date)}`
    : `${plan.hostName} is making a plan. Vote for what works for you.`;
  return {
    title: plan.title,
    description,
    robots: { index: false },
    openGraph: { title: plan.title, description, siteName: "Plan Pakki" },
  };
}

export default async function PlanPage({ params }: Props) {
  const plan = await loadPlan((await params).slug);
  if (!plan) notFound();
  const db = await getDb();
  const token = await hostToken(plan);
  const voters = await getVoters(db, plan);
  const mine = await voterId(plan);
  const me = voters.find((voter) => voter.id === mine);
  const results = countVotes(plan.options, voters);
  const leaders = findLeaders(plan.options, results);
  // One leader wins outright. A tie has no winner until the wheel has been spun.
  const winner = leaders.length > 1 ? await getSpin(db, plan, leaders) : (leaders[0] ?? null);
  // The real price replaces the estimate as soon as the host knows it
  const settled = plan.confirmed && {
    ...plan.confirmed,
    cost: plan.finalCost ?? plan.confirmed.cost,
  };
  const payers = token ? await getPayers(db, plan) : [];
  const ideas = await getIdeas(db, plan);
  const comments = await getComments(db, plan);
  const late = plan.lastDay !== "" && plan.lastDay < today();
  const url = `${await getOrigin()}/p/${plan.slug}`;
  const share = { url, exact: plan.finalCost !== null };
  return (
    <main className="stack">
      <LiveUpdates slug={plan.slug} version={await planVersion(db, plan)} />
      <div>
        <h1>{plan.title}</h1>
        <p className="quiet">Planned by {plan.hostName}</p>
      </div>
      {plan.note && <p>“{plan.note}”</p>}
      {settled && (
        <ConfirmedPlan
          title={plan.title}
          option={settled}
          exact={plan.finalCost !== null}
          options={plan.options}
          results={results}
          voters={voters.length}
          texts={{
            en: confirmedText(plan, settled, share, results.get(settled.id), "en"),
            ur: confirmedText(plan, settled, share, results.get(settled.id), "ur"),
          }}
          url={url}
        />
      )}
      {token && plan.confirmed && (
        <section className="panel">
          <h2>Money</h2>
          <CostForm slug={plan.slug} finalCost={plan.finalCost} />
          <Payments slug={plan.slug} title={plan.title} payers={payers} cost={settled?.cost ?? 0} />
        </section>
      )}
      {token && plan.confirmed && (
        <form action={reopen}>
          <input type="hidden" name="slug" value={plan.slug} />
          <RemoveButton
            label="Change the decision"
            question="Open the voting again? Friends will no longer see this plan as confirmed."
          />
          <p>
            <Link href={`/p/${plan.slug}/manage`}>Manage or delete this plan</Link>
          </p>
        </form>
      )}
      {token && !plan.confirmed && (
        <section className="panel">
          <h2>Get your friends to vote</h2>
          <p>Anyone with this link can vote. They do not need an account.</p>
          <WhatsAppLink text={inviteText(plan, url)}>Invite on WhatsApp</WhatsAppLink>
          <CopyLink label="Link for friends" url={url} />
          <Link href={`/p/${plan.slug}/manage`}>
            Change something in this plan
            {ideas.length > 0 && ` (new ideas: ${ideas.length})`}
          </Link>
          <details>
            <summary>Manage this plan from another device</summary>
            <p>Keep this link to yourself. Whoever opens it can decide the plan.</p>
            <CopyLink label="Your private host link" url={`${url}/host#${token}`} />
          </details>
        </section>
      )}
      {!plan.confirmed && (
        <>
          {plan.lastDay && !late && <p>Vote by the end of {formatDate(plan.lastDay)}.</p>}
          <div role="status">
            <Standing leaders={leaders} voters={voters.length} />
          </div>
          {leaders.length > 1 && (
            <Wheel
              key={leaders.map((option) => option.id).join()}
              slug={plan.slug}
              tied={leaders}
              winner={winner}
              canSpin={token !== null}
            />
          )}
          {token && voters.length > 0 && (
            <ConfirmPanel slug={plan.slug} options={plan.options} favourite={winner ?? undefined} />
          )}
          {late ? (
            <ClosedVote
              lastDay={plan.lastDay}
              options={plan.options}
              results={results}
              voters={voters.length}
            />
          ) : (
            <VoteForm
              slug={plan.slug}
              options={plan.options}
              results={results}
              leaders={leaders}
              voters={voters.length}
              mine={me}
              name={token ? plan.hostName : undefined}
            />
          )}
          <Ideas slug={plan.slug} ideas={ideas} canSuggest={mine !== null && !late} me={me?.name} />
        </>
      )}
      {plan.confirmed && (
        <Link className="button plain" href={`/new?from=${plan.slug}`}>
          Plan something like this again
        </Link>
      )}
      <VoteTable options={plan.options} voters={voters} />
      <Comments slug={plan.slug} comments={comments} voterId={mine} host={token !== null} />
    </main>
  );
}
