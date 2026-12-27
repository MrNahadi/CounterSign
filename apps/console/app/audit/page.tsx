import "server-only";
import { ChevronLeft, ScrollText, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { APPROVAL_ROUTE_MESSAGES, approverKeyFromHeader } from "../../src/approval-routes";
import { AUDIT_ROUTE_MESSAGES, loadEntries, loadVerify } from "../../src/audit-routes";
import {
  AUDIT_COPY,
  type AuditView,
  auditParamsOf,
  auditView,
  type EntryRow,
} from "../../src/audit-view";
import { button, ID, LINK, NUMBER, STROKE, SUPPORT } from "../../src/controls";
import { ConsoleShell } from "../console-shell";
import { SignIn } from "../sign-in";
import { Card, Code, Empty, Notice, Page, Tag } from "../ui";

// Every audit-log entry, newest first (ADR 0034), read on the server with the approver's cookie
// through the read-only audit API. The chain check runs when asked for, as a link to this page
// with `check=1`, so the page stays a server component. Built from Meniscus's Table, Tag, Card
// and Button.

export const metadata: Metadata = { title: "Audit log · Countersign console" };
export const dynamic = "force-dynamic";

function Hash({ hash }: { hash: EntryRow["hash"] }) {
  return (
    <span title={hash.full} className={ID}>
      <span aria-hidden="true">{hash.short}</span>
      <span className="sr-only">{hash.full}</span>
    </span>
  );
}

// On a phone each entry is a short stack: its number and when, what happened, its type and
// reference, then its hash.
function Row({ row }: { row: EntryRow }) {
  return (
    <tr>
      <td className={`${NUMBER} max-rail:order-1 max-rail:text-left max-rail:text-support`}>
        {row.seq}
      </td>
      <td className="min-w-72 font-control max-rail:order-3 max-rail:col-span-2 max-rail:min-w-0">
        {row.href !== null ? (
          <Link href={row.href} className={LINK}>
            {row.summary}
          </Link>
        ) : (
          row.summary
        )}
      </td>
      <td className="max-rail:order-4">
        <Code>{row.type}</Code>
      </td>
      <td
        className={`${ID} whitespace-nowrap max-rail:order-5 max-rail:text-right max-rail:text-support`}
      >
        {row.ref}
      </td>
      <td className="whitespace-nowrap text-ink-muted max-rail:order-6 max-rail:col-span-2 max-rail:text-support">
        <Hash hash={row.hash} />
      </td>
      <td className={`${NUMBER} max-rail:order-2 max-rail:text-support`}>
        <time dateTime={row.at} title={row.at}>
          {row.when}
        </time>
      </td>
    </tr>
  );
}

function Verdict({ view }: { view: NonNullable<AuditView["verdict"]> }) {
  return (
    <Card as="section" aria-label="Chain check" role="status">
      <div className="flex items-start gap-3">
        <Tag tone={view.tone}>
          {view.tone === "positive" ? "Intact" : view.tone === "danger" ? "Broken" : "Not checked"}
        </Tag>
        <p className="min-w-0 break-words font-medium">{view.heading}</p>
      </div>
      {view.problems.length > 0 ? (
        <ul className="cs-rule flex flex-col gap-1.5 pt-3.5">
          {view.problems.map((problem) => (
            <li key={`${problem.seq}-${problem.code}`}>
              <span className="font-semibold tabular-nums">{`#${problem.seq}`}</span>{" "}
              <Code>{problem.code}</Code> {problem.detail}
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}

function EntryTable({ view }: { view: AuditView }) {
  if (view.empty !== null) {
    return (
      <Card>
        <Empty icon={ScrollText}>{view.empty}</Empty>
      </Card>
    );
  }
  return (
    <>
      <div data-meniscus="table" className="overflow-x-auto mn-table cs-table-list">
        <table>
          <thead>
            <tr>
              <th scope="col" className={NUMBER}>
                Seq
              </th>
              <th scope="col">Summary</th>
              <th scope="col">Type</th>
              <th scope="col">Ref</th>
              <th scope="col">Hash</th>
              <th scope="col" className={NUMBER}>
                When
              </th>
            </tr>
          </thead>
          <tbody>
            {view.rows.map((row) => (
              <Row key={row.seq} row={row} />
            ))}
          </tbody>
        </table>
      </div>
      {view.olderHref !== null ? (
        <Link href={view.olderHref} className={`${button("plain")} self-start`}>
          <ChevronLeft strokeWidth={STROKE} aria-hidden="true" />
          {AUDIT_COPY.older}
        </Link>
      ) : null}
    </>
  );
}

export default async function AuditPage({ searchParams }: PageProps<"/audit">) {
  const key = approverKeyFromHeader((await headers()).get("cookie"));
  const signIn = (message: string | null) => (
    <ConsoleShell openApprovals={null}>
      <SignIn title={AUDIT_COPY.title} line={AUDIT_ROUTE_MESSAGES.signInLine} message={message} />
    </ConsoleShell>
  );
  if (key === null) return signIn(null);

  const params = auditParamsOf(await searchParams);
  const deps = { env: process.env };
  const [entries, verify] = await Promise.all([
    loadEntries(key, params.before === undefined ? {} : { before: params.before }, deps),
    params.check ? loadVerify(key, deps) : Promise.resolve(null),
  ]);
  if (
    (!entries.ok && entries.status === 401) ||
    (verify !== null && !verify.ok && verify.status === 401)
  ) {
    return signIn(APPROVAL_ROUTE_MESSAGES.signInAgain);
  }
  const view = entries.ok ? auditView(entries.value, verify, new Date()) : null;
  return (
    <ConsoleShell>
      <Page
        title={AUDIT_COPY.title}
        description={AUDIT_COPY.subtitle}
        actions={
          view !== null ? (
            <>
              <span className={`max-rail:hidden ${SUPPORT}`}>{view.total}</span>
              <Link href={view.checkHref} className={button("primary", "compact")}>
                <ShieldCheck strokeWidth={STROKE} aria-hidden="true" />
                <span>{AUDIT_COPY.check}</span>
              </Link>
            </>
          ) : null
        }
      >
        {view !== null ? (
          <>
            {view.verdict !== null ? <Verdict view={view.verdict} /> : null}
            <EntryTable view={view} />
          </>
        ) : (
          <Notice>{entries.ok ? null : entries.message}</Notice>
        )}
      </Page>
    </ConsoleShell>
  );
}
