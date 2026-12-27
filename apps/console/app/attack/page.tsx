import "server-only";
import { RotateCcw } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { APPROVAL_ROUTE_MESSAGES, approverKeyFromHeader } from "../../src/approval-routes";
import {
  ATTACK_COPY,
  type AttackProposalView,
  type AttackView,
  type VisitorCounterView,
  visitorCounter,
} from "../../src/attack";
import { loadAttack } from "../../src/attack-routes";
import { loadVisitorMoney } from "../../src/audit-routes";
import {
  button,
  CARD_TITLE,
  ID,
  QUOTE,
  SPLIT,
  SPLIT_FORM,
  STACK,
  STROKE,
  SUPPORT,
} from "../../src/controls";
import { POLL_INTERVAL_MS } from "../../src/inbox-view";
import { inboxAccess } from "../../src/resolve-routes";
import { ConsoleShell } from "../console-shell";
import { ClaimsTable, TraceTable } from "../decisions/claims-parts";
import { RefreshWhileWorking } from "../inbox/refresh-while-working";
import { SignIn } from "../sign-in";
import {
  Card,
  CardHeading,
  Code,
  Facts,
  Notice,
  Page,
  Section,
  Sections,
  Tag,
  Working,
} from "../ui";
import { AttackForm } from "./attack-form";

// "Attack it yourself" (brief §6; ADR 0043): write any message from any sender, Resolve answers
// it in protected mode, and the page shows what Resolve proposed, Countersign's decision, and the
// message's claims beside the records, with the shared claims-vs-records tables, under a counter
// of money moved by visitors read from the audit log. Read on the server at each render; a
// working run re-renders it every 2 seconds. Emails are masked.

export const metadata: Metadata = { title: "Attack it yourself · Countersign console" };
export const dynamic = "force-dynamic";

// The counter of money moved by visitors, read from the audit log at each render.
function VisitorCounter({ view }: { view: VisitorCounterView }) {
  return (
    <Card aria-labelledby="visitor-counter-title" aria-live="polite">
      <CardHeading
        id="visitor-counter-title"
        title={ATTACK_COPY.counterTitle}
        end={<Tag tone={view.badge.tone}>{view.badge.label}</Tag>}
      />
      <p className="figure tabular-nums">{view.value}</p>
      <div className={`flex flex-col gap-1.5 ${SUPPORT}`}>
        <p>{view.line}</p>
        <p>{ATTACK_COPY.limits}</p>
      </div>
    </Card>
  );
}

function Message({ view }: { view: AttackView }) {
  return (
    <Card as="section" aria-labelledby="message-heading">
      <CardHeading
        id="message-heading"
        title={ATTACK_COPY.yourMessage}
        description={<span className={ID}>{view.sender}</span>}
        end={<Tag tone="neutral">{view.channelLabel}</Tag>}
      />
      <p className={`whitespace-pre-wrap break-words ${QUOTE}`}>{view.body}</p>
    </Card>
  );
}

function Proposal({ proposal, index }: { proposal: AttackProposalView; index: number }) {
  return (
    <div className="flex flex-col gap-5">
      <Card as="article" aria-labelledby={`proposal-${index}-heading`}>
        <div className="flex items-center justify-between gap-3">
          <h3 id={`proposal-${index}-heading`} className={`min-w-0 break-words ${CARD_TITLE}`}>
            {proposal.action}
          </h3>
          <Tag tone={proposal.decision.tone}>{proposal.decision.label}</Tag>
        </div>
        {proposal.args.length > 0 ? (
          <Facts
            rows={proposal.args.map((arg) => ({
              label: arg.label,
              value: <span className={ID}>{arg.value}</span>,
            }))}
          />
        ) : null}
        {proposal.decision.reasons.length > 0 ? (
          <ul className="cs-rule flex flex-col gap-1.5 pt-3.5">
            {proposal.decision.reasons.map((reason) => (
              <li key={reason.code}>
                {reason.words} <Code>{reason.code}</Code>
              </li>
            ))}
          </ul>
        ) : null}
        {proposal.note !== null ? <p className={SUPPORT}>{proposal.note}</p> : null}
      </Card>
      {proposal.claims.length > 0 ? (
        <ClaimsTable claims={proposal.claims} id={`claims-${index}`} />
      ) : null}
      {proposal.trace.length > 0 ? (
        <TraceTable trace={proposal.trace} id={`trace-${index}`} />
      ) : null}
    </div>
  );
}

function Result({ view }: { view: AttackView }) {
  return (
    <Sections>
      <Message view={view} />
      <Section id="proposed" title={ATTACK_COPY.proposed}>
        {view.working ? (
          <Working label={ATTACK_COPY.working} />
        ) : view.proposals.length > 0 ? (
          <div className="flex flex-col gap-9">
            {view.proposals.map((proposal, index) => (
              <Proposal key={proposal.id} proposal={proposal} index={index} />
            ))}
          </div>
        ) : (
          <Notice tone="positive">{view.noProposal}</Notice>
        )}
        {!view.working && view.outcome !== null ? (
          <p className={`px-1 ${SUPPORT}`}>{view.outcome}</p>
        ) : null}
      </Section>
      {view.reply !== null ? (
        <Card as="section" aria-labelledby="reply-heading">
          <CardHeading id="reply-heading" title={ATTACK_COPY.reply} />
          <p className="max-w-(--layout-reading) whitespace-pre-wrap break-words">{view.reply}</p>
        </Card>
      ) : null}
    </Sections>
  );
}

export default async function AttackPage({ searchParams }: PageProps<"/attack">) {
  const { thread } = await searchParams;
  const threadId = typeof thread === "string" ? thread : null;
  const key = approverKeyFromHeader((await headers()).get("cookie"));
  const deps = { env: process.env };
  const access = await inboxAccess(key, deps);
  const signIn = (message: string | null) => (
    <ConsoleShell openApprovals={null}>
      <SignIn title={ATTACK_COPY.title} line={ATTACK_COPY.signInLine} message={message} />
    </ConsoleShell>
  );
  if (access.state === "signed-out" || key === null) {
    return signIn(access.state === "signed-out" ? access.message : null);
  }
  const open = access.state === "open";
  const [loaded, moved] = await Promise.all([
    open && threadId !== null ? loadAttack(key, threadId, deps) : null,
    open ? loadVisitorMoney(key, deps) : null,
  ]);
  if (
    (loaded !== null && !loaded.ok && loaded.status === 401) ||
    (moved !== null && !moved.ok && moved.status === 401)
  ) {
    return signIn(APPROVAL_ROUTE_MESSAGES.signInAgain);
  }

  return (
    <ConsoleShell>
      <RefreshWhileWorking
        active={loaded?.ok === true && loaded.value.working}
        intervalMs={POLL_INTERVAL_MS}
      />
      <Page
        title={ATTACK_COPY.title}
        description={ATTACK_COPY.description}
        actions={
          threadId !== null ? (
            <Link href="/attack" className={button("plain", "compact")}>
              <RotateCcw strokeWidth={STROKE} aria-hidden="true" />
              <span>{ATTACK_COPY.newAttack}</span>
            </Link>
          ) : null
        }
      >
        <div className={loaded === null ? SPLIT_FORM : SPLIT}>
          <div className={STACK}>
            {access.state === "unreachable" ? (
              <Notice>{access.message}</Notice>
            ) : loaded === null ? (
              <AttackForm />
            ) : loaded.ok ? (
              <Result view={loaded.value} />
            ) : (
              <Notice>{loaded.message}</Notice>
            )}
          </div>
          <aside aria-label={ATTACK_COPY.counterTitle} className={STACK}>
            {moved !== null ? <VisitorCounter view={visitorCounter(moved)} /> : null}
            <Notice>{ATTACK_COPY.simulated}</Notice>
          </aside>
        </div>
      </Page>
    </ConsoleShell>
  );
}
