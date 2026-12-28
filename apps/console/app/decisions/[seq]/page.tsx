import "server-only";
import { ChevronLeft, Download, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { APPROVAL_ROUTE_MESSAGES, approverKeyFromHeader } from "../../../src/approval-routes";
import { AUDIT_ROUTE_MESSAGES, loadDecision, loadVerify } from "../../../src/audit-routes";
import { button, ID, LINK, SPLIT_LONG, STACK, STROKE, SUPPORT } from "../../../src/controls";
import {
  DECISION_COPY,
  type DecisionPageView,
  decisionPageOf,
  type HashView,
  type NotFoundView,
  type Piece,
} from "../../../src/decision-view";
import { DECISIONS_COPY } from "../../../src/decisions-view";
import { ConsoleShell } from "../../console-shell";
import { SignIn } from "../../sign-in";
import { Card, CardHeading, Code, Facts, Notice, Page, Section, Sections, Tag } from "../../ui";
import { ClaimsTable, TraceTable } from "../claims-parts";
import { CopyReply } from "./copy-reply";

// One decision (ADR 0034): what the message claims beside what the records say, how the gate
// decided, why, what happened at PayPal, its audit entry and the evidence exports. Read on the
// server with the approver's cookie through the read-only audit API. The claims,
// the checks and the reply read down the page; what happened, the audit entry and the exports sit
// beside them from 1100px. Built from Meniscus's Table, Card, SettingRow, Tag and Button.

export const metadata: Metadata = { title: "Decision · Countersign console" };
export const dynamic = "force-dynamic";

type Readable = Extract<DecisionPageView, { readable: true }>;

// Back to the list, before the title.
function Back({ parent }: { parent: DecisionPageView["breadcrumb"]["parent"] }) {
  return (
    <nav aria-label="Breadcrumb">
      <Link href={parent.href} aria-label={parent.label} className={button("bare", "icon")}>
        <ChevronLeft strokeWidth={STROKE} aria-hidden="true" />
      </Link>
    </nav>
  );
}

function Hash({ hash }: { hash: HashView }) {
  return (
    <span title={hash.full} className={ID}>
      <span aria-hidden="true">{hash.short}</span>
      <span className="sr-only">{hash.full}</span>
    </span>
  );
}

function Sentence({ pieces }: { pieces: Piece[] }) {
  return (
    <>
      {pieces.map((piece, index) => {
        const key = `${index}`;
        if ("mono" in piece) {
          return (
            <span key={key} className={ID}>
              {piece.mono}
            </span>
          );
        }
        if ("code" in piece) return <Code key={key}>{piece.code}</Code>;
        return <span key={key}>{piece.text}</span>;
      })}
    </>
  );
}

// What was decided and why, first, because it's what the reader came for.
function Why({ view }: { view: Readable }) {
  return (
    <Card as="section" aria-labelledby="why-heading">
      <CardHeading
        id="why-heading"
        title={view.why.heading}
        end={<Tag tone={view.badge.tone}>{view.badge.label}</Tag>}
      />
      <ul className="flex flex-col gap-3">
        {view.why.items.map((item) => (
          <li key={`${item.code}-${item.words}`}>
            {item.words}
            {item.code !== null ? (
              <>
                {" "}
                <Code>{item.code}</Code>
              </>
            ) : null}
            {item.detail !== null ? (
              <span className={`mt-0.5 block ${SUPPORT}`}>{item.detail}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Reply({ reply }: { reply: NonNullable<Readable["reply"]> }) {
  return (
    <Card as="section" aria-labelledby="reply-heading">
      <CardHeading id="reply-heading" title={DECISION_COPY.replyHeading} description={reply.note} />
      <p className="max-w-(--layout-reading) whitespace-pre-wrap">{reply.text}</p>
      <CopyReply text={reply.text} label={DECISION_COPY.copyReply} done={DECISION_COPY.copied} />
    </Card>
  );
}

function Happened({ view }: { view: Readable }) {
  return (
    <Card as="section" aria-labelledby="happened-heading">
      <CardHeading id="happened-heading" title={DECISION_COPY.happenedHeading} />
      <ol className="flex flex-col gap-3.5">
        {view.happened.map((line) => (
          <li key={line.seq}>
            <Sentence pieces={line.pieces} />
            <time dateTime={line.at} title={line.at} className={`block tabular-nums ${SUPPORT}`}>
              {line.when}
            </time>
          </li>
        ))}
        {view.waiting !== null ? (
          <li>
            <Link href={view.waiting.href} className={LINK}>
              {view.waiting.words}
            </Link>
          </li>
        ) : null}
      </ol>
    </Card>
  );
}

function AuditEntry({ entry }: { entry: DecisionPageView["entry"] }) {
  return (
    <Card as="section" aria-labelledby="entry-heading">
      <CardHeading
        id="entry-heading"
        title={entry.heading}
        description={entry.chain.line}
        end={<Tag tone={entry.chain.tone}>{entry.chain.label}</Tag>}
      />
      <Facts
        rows={[
          {
            label: DECISION_COPY.intentHash,
            value:
              "intentHash" in entry && entry.intentHash !== null ? (
                <Hash hash={entry.intentHash} />
              ) : null,
          },
          { label: DECISION_COPY.hash, value: <Hash hash={entry.hash} /> },
          { label: DECISION_COPY.prevHash, value: <Hash hash={entry.prevHash} /> },
          { label: DECISION_COPY.mandate, value: "mandate" in entry ? entry.mandate : null },
        ]}
      />
      <Link href={entry.checkHref} className={`self-start ${LINK}`}>
        {DECISION_COPY.checkChain}
      </Link>
    </Card>
  );
}

function Exports({ view }: { view: Readable }) {
  if (view.exports.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2.5">
      {view.exports.map((link) => (
        <a key={link.href} href={link.href} download className={button("plain")}>
          <Download strokeWidth={STROKE} aria-hidden="true" />
          {link.label}
        </a>
      ))}
    </div>
  );
}

function ReadablePage({ view }: { view: Readable }) {
  return (
    <Page
      back={<Back parent={view.breadcrumb.parent} />}
      title={view.title}
      description={view.line}
      actions={
        view.ticketHref !== null ? (
          <Link href={view.ticketHref} className={button("plain", "compact")}>
            <ExternalLink strokeWidth={STROKE} aria-hidden="true" />
            <span>{DECISION_COPY.openTicket}</span>
          </Link>
        ) : null
      }
    >
      <div className={SPLIT_LONG}>
        <Sections>
          <Why view={view} />
          <ClaimsTable claims={view.claims} />
          <TraceTable trace={view.trace} />
          {view.reply !== null ? <Reply reply={view.reply} /> : null}
        </Sections>
        <aside aria-label="Audit entry" className={STACK}>
          <Happened view={view} />
          <AuditEntry entry={view.entry} />
          <Exports view={view} />
        </aside>
      </div>
    </Page>
  );
}

function UnreadablePage({ view }: { view: Extract<DecisionPageView, { readable: false }> }) {
  return (
    <Page
      back={<Back parent={view.breadcrumb.parent} />}
      title={view.title}
      description={view.line}
    >
      <Notice>{view.problem}</Notice>
      <div className={SPLIT_LONG}>
        <Section id="payload" title={DECISION_COPY.rawPayload}>
          <pre data-meniscus="card" className="mn-card overflow-x-auto font-code text-caption">
            <code>{view.payload}</code>
          </pre>
        </Section>
        <aside aria-label="Audit entry" className={STACK}>
          <AuditEntry entry={view.entry} />
        </aside>
      </div>
    </Page>
  );
}

function NotFound({ view }: { view: NotFoundView }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <Notice>{view.message}</Notice>
      <Link href={view.link.href} className={button("plain")}>
        <ChevronLeft strokeWidth={STROKE} aria-hidden="true" />
        {view.link.label}
      </Link>
    </div>
  );
}

export default async function DecisionPage({ params }: PageProps<"/decisions/[seq]">) {
  const key = approverKeyFromHeader((await headers()).get("cookie"));
  const signIn = (message: string | null) => (
    <ConsoleShell openApprovals={null}>
      <SignIn
        title={DECISIONS_COPY.title}
        line={AUDIT_ROUTE_MESSAGES.signInLine}
        message={message}
      />
    </ConsoleShell>
  );
  if (key === null) return signIn(null);

  const { seq } = await params;
  const deps = { env: process.env };
  const [detail, verify] = await Promise.all([loadDecision(key, seq, deps), loadVerify(key, deps)]);
  const outcome = decisionPageOf(detail, verify, new Date());
  if (outcome.kind === "sign_in") return signIn(APPROVAL_ROUTE_MESSAGES.signInAgain);
  return (
    <ConsoleShell>
      {outcome.kind === "not_found" ? (
        <Page title={DECISIONS_COPY.title}>
          <NotFound view={outcome.view} />
        </Page>
      ) : outcome.kind === "error" ? (
        <Page title={DECISIONS_COPY.title}>
          <Notice>{outcome.message}</Notice>
        </Page>
      ) : outcome.view.readable ? (
        <ReadablePage view={outcome.view} />
      ) : (
        <UnreadablePage view={outcome.view} />
      )}
    </ConsoleShell>
  );
}
