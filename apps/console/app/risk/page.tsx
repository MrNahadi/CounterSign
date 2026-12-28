import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { APPROVAL_ROUTE_MESSAGES, approverKeyFromHeader } from "../../src/approval-routes";
import { loadVerify } from "../../src/audit-routes";
import { SUPPORT } from "../../src/controls";
import { loadRiskDecisions, RISK_COPY, type RiskView, riskView } from "../../src/risk-view";
import { ConsoleShell } from "../console-shell";
import { SignIn } from "../sign-in";
import { Card, CardHeading, Notice, Page } from "../ui";
import { Analyst } from "./analyst";
import { ChainStatus } from "./chain-status";
import { RefundSpike } from "./refund-spike";
import { RiskGrids } from "./risk-grids";
import { RiskStudio } from "./risk-studio";

// The Risk desk (brief §5 item 11): money protected, decisions by reason code, chain status and the
// refund-spike alert, read on the server from the gate's audit API with the approver's cookie,
// plus the analyst, which builds a widget from a typed question. With an AG Studio licence key
// it's an AG Studio report in the Meniscus theme; without one it falls back to AG Grid Community
// grids under Meniscus cards (brief §5 cut line). Nothing here moves money.

export const metadata: Metadata = { title: "Risk desk · Countersign console" };
export const dynamic = "force-dynamic";

function MoneyProtected({ money }: { money: RiskView["money"] }) {
  return (
    <Card aria-labelledby="money-protected-title">
      <CardHeading id="money-protected-title" title={RISK_COPY.moneyTitle} />
      <p className="figure tabular-nums">{money.value}</p>
      <p className={`mt-auto ${SUPPORT}`}>{money.line}</p>
    </Card>
  );
}

function CommunityDesk({ view }: { view: RiskView }) {
  return (
    <>
      <div className="grid gap-[inherit] md:grid-cols-2 panel:grid-cols-3">
        <MoneyProtected money={view.money} />
        <Card>
          <ChainStatus chain={view.chain} />
        </Card>
        <Card className="md:max-panel:col-span-2">
          <RefundSpike spike={view.spike} />
        </Card>
      </div>
      <Analyst view={view} />
      <RiskGrids view={view} />
    </>
  );
}

function StudioDesk({ view, licenseKey }: { view: RiskView; licenseKey: string }) {
  return (
    <>
      <div className="h-[80vh] min-h-160 overflow-hidden rounded-card-desktop shadow-card">
        <RiskStudio view={view} licenseKey={licenseKey} />
      </div>
      <Analyst view={view} />
    </>
  );
}

export default async function RiskPage() {
  const key = approverKeyFromHeader((await headers()).get("cookie"));
  const signIn = (message: string | null) => (
    <ConsoleShell openApprovals={null}>
      <SignIn title={RISK_COPY.title} line={RISK_COPY.signInLine} message={message} />
    </ConsoleShell>
  );
  if (key === null) return signIn(null);

  const deps = { env: process.env };
  const [decisions, verify] = await Promise.all([
    loadRiskDecisions(key, deps),
    loadVerify(key, deps),
  ]);
  if ((!decisions.ok && decisions.status === 401) || (!verify.ok && verify.status === 401)) {
    return signIn(APPROVAL_ROUTE_MESSAGES.signInAgain);
  }
  const view = decisions.ok ? riskView(decisions.value, verify, new Date()) : null;
  const licenseKey = process.env.AG_STUDIO_LICENSE_KEY?.trim() || null;
  return (
    <ConsoleShell>
      <Page
        title={RISK_COPY.title}
        description={view === null ? RISK_COPY.subtitle : `${RISK_COPY.subtitle} ${view.window}`}
      >
        {view === null ? (
          <Notice>{decisions.ok ? null : decisions.message}</Notice>
        ) : (
          <>
            {view.notes.length > 0 ? <Notice tone="warning">{view.notes.join(" ")}</Notice> : null}
            {licenseKey === null ? (
              <CommunityDesk view={view} />
            ) : (
              <StudioDesk view={view} licenseKey={licenseKey} />
            )}
          </>
        )}
      </Page>
    </ConsoleShell>
  );
}
