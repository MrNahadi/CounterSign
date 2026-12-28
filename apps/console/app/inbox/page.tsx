import "server-only";
import { ChevronLeft, MessageSquareText } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { approverKeyFromHeader } from "../../src/approval-routes";
import { button, PICK, STROKE } from "../../src/controls";
import { listIsWorking, POLL_INTERVAL_MS, threadListItems, threadView } from "../../src/inbox-view";
import { INBOX_SIGN_IN, inboxAccess, loadThread, loadThreads } from "../../src/resolve-routes";
import { ConsoleShell } from "../console-shell";
import { SignIn } from "../sign-in";
import { Card, Empty, Notice, Page } from "../ui";
import { InboxFrame } from "./inbox-header";
import { ThreadDetail, ThreadList } from "./inbox-parts";
import { RefreshWhileWorking } from "./refresh-while-working";

// The merchant's inbox: simulated customer threads, Resolve's replies and what Resolve did.
// Read from Resolve on the server at each render; a working run re-renders it every 2 seconds.
// The page scrolls as a whole: from 900px up the thread list sits beside the thread, and
// below it one of the two shows at a time.

export const metadata: Metadata = { title: "Inbox · Countersign console" };
export const dynamic = "force-dynamic";

export default async function InboxPage({ searchParams }: PageProps<"/inbox">) {
  const { thread } = await searchParams;
  const selectedId = typeof thread === "string" ? thread : null;
  const deps = { env: process.env };
  const access = await inboxAccess(approverKeyFromHeader((await headers()).get("cookie")), deps);
  if (access.state === "signed-out") {
    return (
      <ConsoleShell openApprovals={null}>
        <SignIn title={INBOX_SIGN_IN.title} line={INBOX_SIGN_IN.line} message={access.message} />
      </ConsoleShell>
    );
  }
  if (access.state === "unreachable") {
    return (
      <ConsoleShell>
        <Page title={INBOX_SIGN_IN.title}>
          <Notice>{access.message}</Notice>
        </Page>
      </ConsoleShell>
    );
  }
  const now = new Date();
  const [list, detail] = await Promise.all([
    loadThreads(deps),
    selectedId === null ? Promise.resolve(null) : loadThread(selectedId, deps),
  ]);
  const view = detail?.ok ? threadView(detail.value, { now }) : null;
  const working = (list.ok && listIsWorking(list.value)) || (view?.working ?? false);

  return (
    <ConsoleShell>
      <RefreshWhileWorking active={working} intervalMs={POLL_INTERVAL_MS} />
      <InboxFrame
        back={
          selectedId !== null ? (
            <Link
              href="/inbox"
              aria-label="All threads"
              className={`${button("bare", "icon")} side:hidden!`}
            >
              <ChevronLeft strokeWidth={STROKE} aria-hidden="true" />
            </Link>
          ) : null
        }
      >
        {list.ok ? (
          <div className={PICK}>
            <div className={selectedId === null ? "" : "max-side:hidden"}>
              <ThreadList items={threadListItems(list.value, { now, selectedId })} />
            </div>
            <div className={`min-w-0 ${selectedId === null ? "max-side:hidden" : ""}`}>
              {detail === null ? (
                <Card>
                  <Empty icon={MessageSquareText}>
                    Pick a thread to read it and see what Resolve did.
                  </Empty>
                </Card>
              ) : detail.ok && view !== null ? (
                <ThreadDetail view={view} />
              ) : (
                <Notice>{detail.ok ? null : detail.message}</Notice>
              )}
            </div>
          </div>
        ) : (
          <Notice>{list.message}</Notice>
        )}
      </InboxFrame>
    </ConsoleShell>
  );
}
