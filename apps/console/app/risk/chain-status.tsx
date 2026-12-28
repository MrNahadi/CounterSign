"use client";

import { ID, SUPPORT } from "../../src/controls";
import { RISK_COPY, type RiskView } from "../../src/risk-view";
import { CardHeading, Code, Tag } from "../ui";

// The chain's status, from the check the gate ran when the page loaded: a tag, the gate's sentence
// and each problem. Used as an AG Studio widget and as a card in the Community view.
export function ChainStatus({ chain }: { chain: RiskView["chain"] }) {
  return (
    <div className="flex h-full min-w-0 flex-col gap-3.5">
      <CardHeading title={RISK_COPY.chainTitle} end={<Tag tone={chain.tone}>{chain.badge}</Tag>} />
      <p role="status" className={`min-w-0 ${ID}`}>
        {chain.heading}
      </p>
      {chain.problems.length > 0 ? (
        <ul className={`flex flex-col gap-1 ${SUPPORT}`}>
          {chain.problems.map((problem) => (
            <li key={`${problem.seq}-${problem.code}`}>
              <span className={ID}>{`#${problem.seq}`}</span> <Code>{problem.code}</Code>{" "}
              {problem.detail}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
