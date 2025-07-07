import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClosedVote } from "@/components/ClosedVote";
import { Comments } from "@/components/Comments";
import { ConfirmedPlan } from "@/components/ConfirmedPlan";
import { ConfirmPanel } from "@/components/ConfirmPanel";
import { Ideas } from "@/components/Ideas";
import { InvitePanel } from "@/components/InvitePanel";
import { LiveUpdates } from "@/components/LiveUpdates";
import { SettledPanel } from "@/components/SettledPanel";
import { Standing } from "@/components/Standing";
import { VoteForm } from "@/components/VoteForm";
import { VoteTable } from "@/components/VoteTable";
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
import { confirmedText } from "@/lib/whatsapp";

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
      {token && settled && <SettledPanel plan={plan} payers={payers} cost={settled.cost} />}
      {token && !settled && (
        <InvitePanel plan={plan} url={url} token={token} ideas={ideas.length} />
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
