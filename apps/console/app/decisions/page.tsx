import "server-only";
import { ChevronLeft, Scale, Search } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { APPROVAL_ROUTE_MESSAGES, approverKeyFromHeader } from "../../src/approval-routes";
import { AUDIT_ROUTE_MESSAGES, loadDecisions, loadVerify } from "../../src/audit-routes";
import { button, ID, LINK, NUMBER, STROKE, SUPPORT } from "../../src/controls";
import {
  type ChainView,
  chainView,
  DECISIONS_COPY,
  type DecisionListRow,
  type DecisionsView,
  decisionFiltersOf,
  decisionsView,
} from "../../src/decisions-view";
import { ConsoleShell } from "../console-shell";
import { SegmentedLinks } from "../segmented";
import { SignIn } from "../sign-in";
import { Card, Code, Empty, Notice, Page, Tag } from "../ui";

// Every decision the gate recorded (ADR 0034), read on the server with the approver's cookie
// through the read-only audit API. Built from Meniscus's Table, Tag, Segmented,
// Search field and Button.

export const metadata: Metadata = { title: "Decisions · Countersign console" };
export const dynamic = "force-dynamic";

function ChainLine({ chain }: { chain: ChainView }) {
  return (
    <section
      aria-label="Audit chain"
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 px-1 ${SUPPORT}`}
    >
      <Tag tone={chain.tone}>{chain.label}</Tag>
      <p>{chain.line}</p>
      {chain.link !== null ? (
        <Link href={chain.link.href} className={LINK}>
          {chain.link.label}
        </Link>
      ) : null}
    </section>
  );
}

function Toolbar({ view }: { view: DecisionsView }) {
  return (
    <div
      data-meniscus="toolbar"
      className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
    >
      <SegmentedLinks
        label={DECISIONS_COPY.filterLabel}
        items={view.segments}
        className="mn-seg--counts"
      />
      <form action="/decisions" method="get" className="mn-search md:max-w-72">
        {view.search.decision !== null ? (
          <input type="hidden" name="decision" value={view.search.decision} />
        ) : null}
        <button type="submit" aria-label={DECISIONS_COPY.search}>
          <Search strokeWidth={STROKE} aria-hidden="true" />
        </button>
        <label htmlFor="decisions-q" className="sr-only">
          {DECISIONS_COPY.searchLabel}
        </label>
        <input
          id="decisions-q"
          name="q"
          type="search"
          autoComplete="off"
          spellCheck={false}
          maxLength={200}
          defaultValue={view.search.q}
          placeholder={DECISIONS_COPY.searchPlaceholder}
        />
      </form>
    </div>
  );
}

// On a phone each decision is a short stack: the action and its amount, the decision and when, the
// ticket, why, then the status and its record.
function Row({ row }: { row: DecisionListRow }) {
  const when = (
    <td className={`${NUMBER} max-rail:order-4 max-rail:text-support`}>
      <time dateTime={row.at} title={row.at}>
        {row.when}
      </time>
    </td>
  );
  if (!row.readable) {
    return (
      <tr>
        <td className="font-control whitespace-nowrap">
          <Link href={row.href} className={LINK}>{`Decision ${row.seq}`}</Link>
        </td>
        <td className="max-rail:hidden" />
        <td className="max-rail:hidden" />
        <td className="max-rail:hidden" />
        <td className="max-rail:order-7 max-rail:col-span-2">
          <span className="block">{row.why.words}</span>
          <span className={`block ${SUPPORT}`}>{row.problem}</span>
        </td>
        <td className="max-rail:hidden" />
        {when}
      </tr>
    );
  }
  return (
    <tr>
      <td className="font-control whitespace-nowrap max-rail:order-1">
        <Link href={row.href} className={LINK}>
          {row.action}
          <span className="sr-only">{`, decision ${row.seq}`}</span>
        </Link>
      </td>
      <td className="max-rail:order-5 max-rail:col-span-2">
        <span className="block break-words">{row.sender ?? DECISIONS_COPY.noTicket}</span>
        {row.claim !== null ? <span className={`block ${SUPPORT}`}>{row.claim}</span> : null}
      </td>
      <td className={`${NUMBER} is-strong max-rail:order-2`}>{row.amount}</td>
      <td className="max-rail:order-3">
        <Tag tone={row.decision.tone}>{row.decision.label}</Tag>
      </td>
      <td className="rail:min-w-50 max-rail:order-6 max-rail:col-span-2">
        <span className="block">{row.why.words}</span>
        {row.why.code !== null ? <Code>{row.why.code}</Code> : null}
      </td>
      <td className="max-rail:order-7 max-rail:col-span-2 max-rail:flex max-rail:flex-wrap max-rail:items-baseline max-rail:justify-between max-rail:gap-3 max-rail:empty:hidden">
        {row.status === null ? null : row.status.href !== null ? (
          <Link href={row.status.href} className={LINK}>
            {row.status.words}
          </Link>
        ) : (
          row.status.words
        )}
        {row.record !== null ? (
          <span className={`block rail:whitespace-nowrap ${ID} ${SUPPORT}`}>{row.record}</span>
        ) : null}
      </td>
      {when}
    </tr>
  );
}

function DecisionTable({ view }: { view: DecisionsView }) {
  return (
    <>
      <Toolbar view={view} />
      {view.empty !== null ? (
        <Card>
          <Empty icon={Scale}>{view.empty}</Empty>
        </Card>
      ) : (
        <div data-meniscus="table" className="overflow-x-auto mn-table cs-table-list">
          <table>
            <thead>
              <tr>
                <th scope="col">Action</th>
                <th scope="col">Ticket</th>
                <th scope="col" className={NUMBER}>
                  Amount
                </th>
                <th scope="col">Decision</th>
                <th scope="col">Why</th>
                <th scope="col">Status and record</th>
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
      )}
      {view.olderHref !== null ? (
        <Link href={view.olderHref} className={`${button("plain")} self-start`}>
          <ChevronLeft strokeWidth={STROKE} aria-hidden="true" />
          {DECISIONS_COPY.older}
        </Link>
      ) : null}
    </>
  );
}

export default async function DecisionsPage({ searchParams }: PageProps<"/decisions">) {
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

  const filters = decisionFiltersOf(await searchParams);
  const deps = { env: process.env };
  const [rows, verify] = await Promise.all([
    loadDecisions(key, filters, deps),
    loadVerify(key, deps),
  ]);
  if ((!rows.ok && rows.status === 401) || (!verify.ok && verify.status === 401)) {
    return signIn(APPROVAL_ROUTE_MESSAGES.signInAgain);
  }
  const now = new Date();
  const view = rows.ok ? decisionsView(rows.value, filters, now) : null;
  return (
    <ConsoleShell>
      <Page title={DECISIONS_COPY.title} description={DECISIONS_COPY.subtitle}>
        {view !== null ? (
          <DecisionTable view={view} />
        ) : (
          <Notice>{rows.ok ? null : rows.message}</Notice>
        )}
        <ChainLine chain={chainView(verify, now)} />
      </Page>
    </ConsoleShell>
  );
}
