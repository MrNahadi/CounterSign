"use client";

import {
  Check,
  CircleAlert,
  CircleCheck,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  LogOut,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import {
  APPROVALS_COPY,
  APPROVALS_POLL_INTERVAL_MS,
  type ApprovingView,
  answerCard,
  type CardView,
  type ClaimPairView,
  CONTROL_CLASSES,
  type DocumentView,
  type Outcome,
  type PageView,
  REJECTION_SENTENCES,
  type RecentLine,
  signOut,
} from "../../src/approvals-view";
import {
  CARD_TITLE,
  FIELD_ERROR,
  ID,
  QUOTE,
  SPLIT,
  STACK,
  STROKE,
  SUPPORT,
} from "../../src/controls";
import type { QrView } from "../../src/qr-view";
import { OpenOnPhone } from "../open-on-phone";
import { Card, CardHeading, Code, Empty, Facts, Notice, Page, Spinner, Tag } from "../ui";

// The approvals page (ADR 0032), phone first: the approver signs in with the key, sees each held
// call as an itemized card, and answers it with one tap. Card views are built on the server and
// arrive as plain props; this file only renders them and talks to the console's own routes.

function SignOut() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  async function leave() {
    if (pending) return;
    setPending(true);
    await signOut();
    setPending(false);
    router.refresh();
  }
  return (
    <button
      type="button"
      onClick={leave}
      disabled={pending}
      aria-busy={pending ? true : undefined}
      className={CONTROL_CLASSES.signOut}
    >
      {pending ? <Spinner /> : <LogOut strokeWidth={STROKE} aria-hidden="true" />}
      <span>{APPROVALS_COPY.signOut}</span>
    </button>
  );
}

/** "Refund $240.00" as its words and its amount, so the amount can be set large. */
function splitAmount(title: string): { words: string; amount: string | null } {
  const match = /^(.+?)\s((?:[A-Z]{3}\s)?[^\sA-Za-z\d]{0,2}\d[\d.,]*(?:\s[A-Z]{3})?)$/.exec(title);
  return match?.[1] && match[2]
    ? { words: match[1], amount: match[2] }
    : { words: title, amount: null };
}

// A part of a card: its heading, then its content, under a hairline.
function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="cs-rule flex flex-col gap-1.5 pt-3.5">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </section>
  );
}

const COLUMN_LABEL = "text-support text-ink-muted";

/** The claim, the record and the verdict in a row; under 768px, one under the other. */
function ClaimPairs({ pairs }: { pairs: ClaimPairView[] }) {
  const columns = "md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem] md:gap-4";
  return (
    <section aria-label={APPROVALS_COPY.claimsHeading} className="cs-rule pt-3.5">
      <div className={`hidden ${columns}`}>
        <h3 className={COLUMN_LABEL}>{APPROVALS_COPY.claimsColumn}</h3>
        <h3 className={COLUMN_LABEL}>{APPROVALS_COPY.recordsColumn}</h3>
      </div>
      <ul className="divide-y divide-well">
        {pairs.map((pair) => (
          <li
            key={pair.check}
            className={`flex flex-col gap-2 py-3 first:max-md:pt-0 last:pb-0 ${columns}`}
          >
            <div className="flex flex-col gap-0.5">
              <h3 className={`${COLUMN_LABEL} md:hidden`}>{APPROVALS_COPY.claimsColumn}</h3>
              {pair.claim === null ? (
                <p className="text-ink-muted">{APPROVALS_COPY.noClaim}</p>
              ) : (
                <>
                  <p className="font-medium">{pair.claim.text}</p>
                  {pair.claim.quote !== null ? (
                    <p className={`whitespace-pre-wrap break-words ${SUPPORT}`}>
                      {pair.claim.quote}
                    </p>
                  ) : null}
                  {pair.claim.simulated ? (
                    <span className="mt-1">
                      <Tag tone="neutral">Simulated</Tag>
                    </span>
                  ) : null}
                </>
              )}
            </div>
            <div className="flex flex-col gap-0.5">
              <h3 className={`${COLUMN_LABEL} md:hidden`}>{APPROVALS_COPY.recordsColumn}</h3>
              <p className="break-words font-medium">{pair.record.lead}</p>
              {pair.record.detail !== "" ? <p className={SUPPORT}>{pair.record.detail}</p> : null}
              {pair.record.sources.map((source) => (
                <p key={`${source.call}-${source.id}`} className={SUPPORT}>
                  {`${source.words}, ${source.call} `}
                  <Code>{source.id}</Code>
                </p>
              ))}
            </div>
            <span className="md:text-right">
              <Tag tone={pair.verdict.tone}>{pair.verdict.label}</Tag>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A short hash with its full value as the tooltip, and in full for screen readers. */
function Hash({ hash }: { hash: DocumentView["sha"] }) {
  return (
    <span title={hash.full} className={ID}>
      <span aria-hidden="true">{`SHA-256 ${hash.short}`}</span>
      <span className="sr-only">{`SHA-256 ${hash.full}`}</span>
    </span>
  );
}

function Codes({ values }: { values: string[] }) {
  return (
    <span className="inline-flex flex-wrap gap-1 align-middle">
      {values.map((value) => (
        <Code key={value}>{value}</Code>
      ))}
    </span>
  );
}

/** What approving sends: the parameters as rows, then each evidence item and document. */
function Approving({ view }: { view: ApprovingView }) {
  return (
    <Part title={APPROVALS_COPY.approvingHeading}>
      {view.line !== null ? <p className={SUPPORT}>{view.line}</p> : null}
      {view.rows.length > 0 ? (
        <div className="mt-1.5">
          <Facts
            rows={view.rows.map((row) => ({
              label: row.label,
              value: (
                <span className={row.mono ? ID : "whitespace-pre-wrap break-words"}>
                  {row.text}
                  {row.code !== undefined ? (
                    <span className={`block ${ID} ${SUPPORT}`}>{row.code}</span>
                  ) : null}
                </span>
              ),
            }))}
          />
        </div>
      ) : null}
      {view.items.length > 0 ? (
        <ul aria-label={APPROVALS_COPY.itemsHeading} className="mt-1.5 flex flex-col gap-2.5">
          {view.items.map((item) => (
            <li key={item.id} className={QUOTE}>
              <p className="font-semibold">{item.type}</p>
              <p className="whitespace-pre-wrap break-words">{item.notes}</p>
              {item.tracking !== null ? (
                <p className="cs-sub mt-1">
                  {`${APPROVALS_COPY.tracking}, ${item.tracking.carrier}: `}
                  <Codes values={item.tracking.numbers} />
                </p>
              ) : null}
              {item.refundIds.length > 0 ? (
                <p className="cs-sub mt-1">
                  {`${APPROVALS_COPY.refunds}: `}
                  <Codes values={item.refundIds} />
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {view.documents.length > 0 ? (
        <ul aria-label={APPROVALS_COPY.documentsHeading} className="divide-y divide-well">
          {view.documents.map((file) => (
            <li key={file.id} className="flex items-center gap-3 py-2.5 last:pb-0">
              <span className={`cs-dot ${file.href === null ? "cs-dot--red" : ""}`}>
                {file.href === null ? (
                  <CircleAlert strokeWidth={STROKE} aria-hidden="true" />
                ) : (
                  <FileText strokeWidth={STROKE} aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium">{file.name}</p>
                <p className={SUPPORT}>
                  {file.size !== null ? (
                    <span className="tabular-nums">{`${file.size} · `}</span>
                  ) : null}
                  <Hash hash={file.sha} />
                </p>
                {file.href === null ? (
                  <p className="text-support font-medium text-red-text">{file.problem}</p>
                ) : null}
              </div>
              {file.href !== null ? (
                <a
                  href={file.href}
                  download
                  aria-label={`${APPROVALS_COPY.download} ${file.name}`}
                  className={CONTROL_CLASSES.download}
                >
                  <Download strokeWidth={STROKE} aria-hidden="true" />
                  <span>{APPROVALS_COPY.download}</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </Part>
  );
}

const OUTCOME = {
  positive: { fill: "cs-alert cs-alert--positive", Icon: CircleCheck },
  warning: { fill: "cs-alert cs-alert--warning", Icon: CircleAlert },
  danger: { fill: "cs-alert cs-alert--danger", Icon: CircleAlert },
  neutral: { fill: "cs-alert", Icon: Check },
} as const;

function OutcomeLine({ outcome }: { outcome: Outcome }) {
  const { fill, Icon } = OUTCOME[outcome.tone];
  return (
    <p role="status" className={fill}>
      <Icon strokeWidth={STROKE} aria-hidden="true" />
      <span>{outcome.sentence}</span>
    </p>
  );
}

function ApprovalCard({
  card,
  outcome,
  pending,
  error,
  onAnswer,
}: {
  card: CardView;
  outcome: Outcome | null;
  pending: "approve" | "deny" | null;
  error: string | null;
  onAnswer: (answer: "approve" | "deny") => void;
}) {
  const meta = [card.order, card.sender].filter((part) => part !== null);
  const { words, amount } = splitAmount(card.title);
  return (
    <Card as="article" aria-labelledby={`card-${card.id}`}>
      <header>
        <div className="flex items-start justify-between gap-3">
          <h2 id={`card-${card.id}`} className="min-w-0">
            <span className={amount === null ? CARD_TITLE : "font-semibold"}>{words}</span>{" "}
            {amount !== null ? (
              <span className="page-title block tabular-nums">{amount}</span>
            ) : null}
          </h2>
          {outcome === null ? (
            <Tag tone="warning" icon={Clock}>
              <span className="tabular-nums">{card.timeLeft}</span>
            </Tag>
          ) : null}
        </div>
        {meta.length > 0 || card.simulated ? (
          <p className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 ${SUPPORT}`}>
            <span className="min-w-0 break-words">{meta.join(" · ")}</span>
            {card.simulated ? <Tag tone="neutral">Simulated</Tag> : null}
          </p>
        ) : null}
      </header>

      <div className="flex flex-col gap-3.5">
        {card.claim !== null || card.excerpt !== null || card.photos.length > 0 ? (
          <div className={`flex flex-col gap-2 ${QUOTE}`}>
            <div>
              {card.claim !== null ? <p className="font-semibold">{card.claim}</p> : null}
              {card.subject !== null ? <p className="cs-sub">{card.subject}</p> : null}
            </div>
            {card.excerpt !== null ? (
              <p className="whitespace-pre-wrap break-words">{card.excerpt}</p>
            ) : null}
            {card.photos.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {card.photos.map((photo) => (
                  <a
                    key={photo.src}
                    href={photo.src}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-tile"
                  >
                    {/* biome-ignore lint/performance/noImgElement: photos come from Resolve through our own route, at their own size */}
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      className="size-20 rounded-tile object-cover"
                    />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {card.reasons.length > 0 ? (
          <Part title="Why it's waiting">
            <ul className="flex flex-col gap-1.5">
              {card.reasons.map((reason) => (
                <li key={reason.code}>
                  {reason.words} <Code>{reason.code}</Code>
                </li>
              ))}
            </ul>
          </Part>
        ) : null}

        {card.claims.length > 0 ? <ClaimPairs pairs={card.claims} /> : null}

        {card.approving !== null ? <Approving view={card.approving} /> : null}

        {card.cannotExecute !== null && outcome === null ? (
          <Notice>{card.cannotExecute}</Notice>
        ) : null}

        {outcome !== null ? (
          <OutcomeLine outcome={outcome} />
        ) : card.actions.length === 0 ? (
          <Notice>{REJECTION_SENTENCES.EXPIRED}</Notice>
        ) : (
          <footer className="cs-answer">
            {error !== null ? (
              <p role="alert" className={FIELD_ERROR}>
                {error}
              </p>
            ) : null}
            <div className="flex gap-2.5">
              {card.actions.includes("deny") ? (
                <button
                  type="button"
                  onClick={() => onAnswer("deny")}
                  disabled={pending !== null}
                  aria-busy={pending === "deny" ? true : undefined}
                  className={CONTROL_CLASSES.deny}
                >
                  {pending === "deny" ? (
                    <Spinner size={19} />
                  ) : (
                    <X strokeWidth={STROKE} aria-hidden="true" />
                  )}
                  Deny
                </button>
              ) : null}
              {card.actions.includes("approve") ? (
                <button
                  type="button"
                  onClick={() => onAnswer("approve")}
                  disabled={pending !== null}
                  aria-busy={pending === "approve" ? true : undefined}
                  className={CONTROL_CLASSES.approve}
                >
                  {pending === "approve" ? (
                    <Spinner size={19} />
                  ) : (
                    <Check strokeWidth={2.6} aria-hidden="true" />
                  )}
                  Approve
                </button>
              ) : null}
            </div>
          </footer>
        )}
      </div>
    </Card>
  );
}

function Recent({ lines }: { lines: RecentLine[] }) {
  return (
    <Card as="section" aria-labelledby="recent-heading">
      <CardHeading id="recent-heading" title="Recent" />
      {lines.length === 0 ? (
        <p className={SUPPORT}>{APPROVALS_COPY.noRecent}</p>
      ) : (
        <ul className="divide-y divide-well">
          {lines.map((line) => (
            <li key={line.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-medium tabular-nums">{line.title}</span>
                <span className={`flex-none tabular-nums ${SUPPORT}`}>{line.time}</span>
              </div>
              <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${SUPPORT}`}>
                <Tag tone={line.tone}>{line.outcome}</Tag>
                {line.order !== null ? <span>{line.order}</span> : null}
              </div>
              {line.detail !== null ? <p className={`${ID} ${SUPPORT}`}>{line.detail}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

type Answered = { card: CardView; outcome: Outcome };

/** Signed in: the open cards, newest first, and the recent answers, re-read every 3 seconds. */
export function ApprovalsBoard({
  view,
  problem,
  qr = null,
}: {
  view: PageView | null;
  problem: string | null;
  qr?: QrView | null;
}) {
  const router = useRouter();
  const [answered, setAnswered] = useState<Record<string, Answered>>({});
  const [pending, setPending] = useState<Record<string, "approve" | "deny">>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, APPROVALS_POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [router]);

  async function answer(card: CardView, choice: "approve" | "deny") {
    if (pending[card.id] !== undefined || answered[card.id] !== undefined) return;
    setPending((all) => ({ ...all, [card.id]: choice }));
    setErrors(({ [card.id]: _, ...rest }) => rest);
    const result = await answerCard(card, choice);
    setPending(({ [card.id]: _, ...rest }) => rest);
    if (result.ok) {
      setAnswered((all) => ({ ...all, [card.id]: { card, outcome: result.value } }));
    } else {
      setErrors((all) => ({ ...all, [card.id]: result.message }));
    }
    router.refresh();
  }

  // Answered cards stay in place with their outcome after the next poll drops them.
  const open = view?.cards ?? [];
  const shown = [
    ...open.map((card) => answered[card.id]?.card ?? card),
    ...Object.values(answered)
      .map(({ card }) => card)
      .filter((card) => !open.some((other) => other.id === card.id)),
  ].sort((a, b) => Number(b.id) - Number(a.id));

  // An expired card has no actions left, so it isn't waiting for anyone.
  const waiting = open.filter(
    (card) => answered[card.id] === undefined && card.actions.length > 0,
  ).length;
  const aside = view !== null || qr !== null;

  return (
    <Page
      title="Approvals"
      description={view !== null && waiting > 0 ? `${waiting} waiting for your answer` : undefined}
      actions={<SignOut />}
    >
      <div className={aside ? SPLIT : ""}>
        <section aria-label="Waiting for you" className={STACK}>
          {problem !== null ? <Notice>{problem}</Notice> : null}
          {view !== null && shown.length === 0 ? (
            <Card>
              <Empty icon={ClipboardCheck}>{APPROVALS_COPY.noOpen}</Empty>
            </Card>
          ) : null}
          {(view !== null ? shown : []).map((card) => (
            <ApprovalCard
              key={card.id}
              card={card}
              outcome={answered[card.id]?.outcome ?? null}
              pending={pending[card.id] ?? null}
              error={errors[card.id] ?? null}
              onAnswer={(choice) => answer(card, choice)}
            />
          ))}
        </section>
        {aside ? (
          <aside aria-label="Recent answers and your phone" className={STACK}>
            {view !== null ? <Recent lines={view.recent} /> : null}
            {qr !== null ? <OpenOnPhone qr={qr} /> : null}
          </aside>
        ) : null}
      </div>
    </Page>
  );
}
