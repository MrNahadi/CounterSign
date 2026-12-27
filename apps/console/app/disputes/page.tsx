import "server-only";
import { ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { APPROVAL_ROUTE_MESSAGES, approverKeyFromHeader } from "../../src/approval-routes";
import { ID, LINK, NUMBER, SUPPORT } from "../../src/controls";
import { DISPUTE_ROUTE_MESSAGES, loadDisputes } from "../../src/dispute-routes";
import { DISPUTES_COPY, type DisputeRow, disputesView } from "../../src/disputes-view";
import { ConsoleShell } from "../console-shell";
import { SignIn } from "../sign-in";
import { Card, Empty, Notice, Page } from "../ui";
import { DraftAgain } from "./draft-again";

// Every dispute PayPal opened and its latest evidence draft (ADR 0035, 0037), read on the server
// from Resolve once the gate has taken the approver's key (ADR 0038). Built from Meniscus's Table
// and Button.

export const metadata: Metadata = { title: "Disputes · Countersign console" };
export const dynamic = "force-dynamic";

// On a phone: the dispute and its amount, the draft and when, then who drafted it and the decision.
function Row({ row }: { row: DisputeRow }) {
  return (
    <tr>
      <td className="max-rail:order-1">
        <span className={`block whitespace-nowrap font-control ${ID}`}>{row.disputeId}</span>
        {row.reason !== null ? (
          <span className={`block whitespace-nowrap ${SUPPORT}`}>{row.reason}</span>
        ) : null}
      </td>
      <td className={`${NUMBER} is-strong max-rail:order-2`}>{row.amount}</td>
      <td className="min-w-48 max-rail:order-3">
        <div className="flex flex-col items-start gap-2">
          {row.draft.href !== null ? (
            <Link href={row.draft.href} className={LINK}>
              {row.draft.words}
            </Link>
          ) : (
            <span>{row.draft.words}</span>
          )}
          {row.canDraftAgain ? <DraftAgain disputeId={row.disputeId} /> : null}
        </div>
      </td>
      <td className="text-ink-muted max-rail:order-5 max-rail:text-support">{row.draftedBy}</td>
      <td className="whitespace-nowrap max-rail:order-6 max-rail:text-right">
        {row.decision !== null ? (
          <Link href={row.decision.href} className={LINK}>
            {row.decision.label}
            <span className="sr-only">{` for ${row.disputeId}`}</span>
          </Link>
        ) : null}
      </td>
      <td className={`${NUMBER} max-rail:order-4 max-rail:text-support`}>
        <time dateTime={row.at} title={row.at}>
          {row.when}
        </time>
      </td>
    </tr>
  );
}

function DisputeTable({ rows }: { rows: DisputeRow[] }) {
  return (
    <div data-meniscus="table" className="overflow-x-auto mn-table cs-table-list">
      <table>
        <thead>
          <tr>
            <th scope="col">Dispute</th>
            <th scope="col" className={NUMBER}>
              Amount
            </th>
            <th scope="col">Draft</th>
            <th scope="col">Drafted by</th>
            <th scope="col">Decision</th>
            <th scope="col" className={NUMBER}>
              When
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <Row key={row.id} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function DisputesPage() {
  const key = approverKeyFromHeader((await headers()).get("cookie"));
  const signIn = (message: string | null) => (
    <ConsoleShell openApprovals={null}>
      <SignIn
        title={DISPUTES_COPY.title}
        line={DISPUTE_ROUTE_MESSAGES.signInLine}
        message={message}
      />
    </ConsoleShell>
  );
  if (key === null) return signIn(null);

  const answer = await loadDisputes(key, { env: process.env });
  if (!answer.ok && answer.status === 401) return signIn(APPROVAL_ROUTE_MESSAGES.signInAgain);
  const view = answer.ok ? disputesView(answer.value, new Date()) : null;
  return (
    <ConsoleShell>
      <Page title={DISPUTES_COPY.title} description={DISPUTES_COPY.subtitle}>
        {view === null ? (
          <Notice>{answer.ok ? null : answer.message}</Notice>
        ) : view.empty !== null ? (
          <Card>
            <Empty icon={ShieldAlert}>{view.empty}</Empty>
          </Card>
        ) : (
          <DisputeTable rows={view.rows} />
        )}
      </Page>
    </ConsoleShell>
  );
}
