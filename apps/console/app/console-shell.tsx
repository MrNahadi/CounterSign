import "server-only";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { approverKeyFromHeader, loadApprovals } from "../src/approval-routes";
import { CARD_TITLE } from "../src/controls";
import { ConsoleNav, ConsoleTabs } from "./console-nav";
import { Logo } from "./logo";
import { ThemeControl } from "./theme-control";

// The app frame (DESIGN.md, Desktop layout): the sidebar is a white card with a 10px gap around it,
// a strip of icons under 900px, and a glass tab bar under 640px. The page itself is plain --page.

// A sidebar count shouldn't hold up a page for long when the gate is slow.
const COUNT_TIMEOUT_MS = 2_000;

/** The number of open approval cards, or null when the approver isn't signed in or it can't be read. */
async function openApprovalCount(): Promise<number | null> {
  const key = approverKeyFromHeader((await headers()).get("cookie"));
  if (key === null) return null;
  const answer = await loadApprovals(key, { env: process.env, timeoutMs: COUNT_TIMEOUT_MS });
  return answer.ok ? answer.value.open.length : null;
}

export async function ConsoleShell({
  children,
  openApprovals,
}: {
  children: ReactNode;
  /** The open-card count when the page has already read it; otherwise the shell reads it. */
  openApprovals?: number | null;
}) {
  const count = openApprovals === undefined ? await openApprovalCount() : openApprovals;
  return (
    <div className="cs-shell">
      <aside className="cs-side">
        <div className="cs-brand">
          <Logo height={17} className="flex-none text-ink" />
          <span className={`cs-brand__t ${CARD_TITLE}`}>Countersign</span>
        </div>
        <ConsoleNav openApprovals={count} />
        <div className="cs-foot">
          <ThemeControl />
        </div>
      </aside>
      <main className="cs-main">{children}</main>
      <ConsoleTabs openApprovals={count} />
    </div>
  );
}
