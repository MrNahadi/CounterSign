"use client";

import { SUPPORT } from "../../src/controls";
import { RISK_COPY, type RiskView } from "../../src/risk-view";
import { CardHeading, Tag } from "../ui";

// The refund-spike alert, from the counts the page worked out (src/risk-spike.ts): a tag, the last
// 24 hours against the week before, what those refunds asked for, and the rule. Used as an AG
// Studio widget and as a card in the Community view. It only reports.
export function RefundSpike({ spike }: { spike: RiskView["spike"] }) {
  return (
    <div className="flex h-full min-w-0 flex-col gap-3.5">
      <CardHeading title={RISK_COPY.spikeTitle} end={<Tag tone={spike.tone}>{spike.badge}</Tag>} />
      <p role="status" className="min-w-0">
        {spike.heading}
        <span className={`mt-1 block ${SUPPORT}`}>{spike.asked}</span>
      </p>
      {spike.unknownWhy !== null ? <p className={SUPPORT}>{spike.unknownWhy}</p> : null}
      <p className={`mt-auto ${SUPPORT}`}>{spike.rule}</p>
    </div>
  );
}
