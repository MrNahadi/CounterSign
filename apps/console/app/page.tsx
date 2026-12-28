import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { approverKeyFromHeader } from "../src/approval-routes";
import { CARD_TITLE, LINK, SPLIT, SUPPORT } from "../src/controls";
import { approvalsUrl, pairedApprovalsUrl, qrView, requestOrigin } from "../src/qr-view";
import { inboxAccess } from "../src/resolve-routes";
import { SCENARIO_CARDS, START_COPY, storefrontLink } from "../src/start-view";
import { ConsoleShell } from "./console-shell";
import { OpenOnPhone } from "./open-on-phone";
import { SignIn } from "./sign-in";
import { ResetDemo, ScenarioCard } from "./start-parts";
import { Card, Notice, Page, Section, Sections } from "./ui";

// The start page (ADR 0043): the judge's guide for everyone, then, once the gate takes the key,
// the scenarios, the phone code and the demo reset. The key is checked on the server at each
// render, as the inbox does.

export const metadata: Metadata = { title: START_COPY.title };
export const dynamic = "force-dynamic";

function Guide() {
  const storefront = storefrontLink(process.env);
  return (
    <div className={SPLIT}>
      <Card as="section" aria-labelledby="steps-heading">
        <h2 id="steps-heading" className={CARD_TITLE}>
          {START_COPY.stepsHeading}
        </h2>
        <ol className="flex flex-col gap-3.5">
          {START_COPY.steps.map((step, i) => (
            <li key={step} className="flex items-start gap-3">
              <span aria-hidden="true" className="mn-steps__n flex-none tabular-nums">
                {i + 1}
              </span>
              <span className="max-w-(--layout-reading) pt-px">{step}</span>
            </li>
          ))}
        </ol>
      </Card>
      <aside aria-label="What this demo is made of">
        <Card>
          <dl className="flex flex-col gap-3.5">
            {[START_COPY.real, START_COPY.simulated].map((item) => (
              <div key={item.label}>
                <dt className="font-semibold">{item.label}</dt>
                <dd className={`mt-0.5 ${SUPPORT}`}>{item.text}</dd>
              </div>
            ))}
          </dl>
          {storefront !== null ? (
            <p className={`cs-rule pt-3.5 ${SUPPORT}`}>
              {START_COPY.storefront.before}
              <a href={storefront} className={LINK}>
                {START_COPY.storefront.link}
              </a>
              {START_COPY.storefront.after}
            </p>
          ) : null}
        </Card>
      </aside>
    </div>
  );
}

export default async function StartPage() {
  const requestHeaders = await headers();
  const key = approverKeyFromHeader(requestHeaders.get("cookie"));
  const access = await inboxAccess(key, { env: process.env });

  let rest: ReactNode;
  if (access.state === "unreachable") {
    rest = (
      <Section label={START_COPY.signIn.title}>
        <Notice>{access.message}</Notice>
      </Section>
    );
  } else if (access.state === "signed-out") {
    rest = (
      <SignIn
        level={2}
        title={START_COPY.signIn.title}
        line={START_COPY.signIn.line}
        message={access.message}
      />
    );
  } else {
    const plain = approvalsUrl({
      publicUrl: process.env.CONSOLE_PUBLIC_URL,
      origin: requestOrigin(requestHeaders),
    });
    // A fresh pairing code in the fragment signs the phone in (ADR 0044); else the plain URL.
    const url =
      plain === null || key === null
        ? plain
        : await pairedApprovalsUrl(plain, key, { env: process.env });
    const qr = url === null ? null : qrView(url);
    rest = (
      <>
        <Section id="scenarios" title={START_COPY.scenariosHeading}>
          <div className="grid grid-cols-1 gap-(--mn-gap) panel:grid-cols-3">
            {SCENARIO_CARDS.map((card) => (
              <ScenarioCard key={card.id} card={card} />
            ))}
          </div>
        </Section>
        <div className="grid grid-cols-1 items-start gap-(--mn-gap) side:grid-cols-2">
          {qr !== null ? <OpenOnPhone qr={qr} /> : null}
          <ResetDemo />
        </div>
      </>
    );
  }

  return (
    <ConsoleShell>
      <Page title={START_COPY.heading} description={START_COPY.line}>
        <Sections>
          <Notice>{START_COPY.hosting}</Notice>
          <Guide />
          {rest}
        </Sections>
      </Page>
    </ConsoleShell>
  );
}
