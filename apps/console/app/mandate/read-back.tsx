import { ID, SUPPORT } from "../../src/controls";
import { DECISION_BADGES } from "../../src/decisions-view";
import {
  DIFF_LABELS,
  type DiffItemView,
  diffTitle,
  MANDATE_COPY,
  type ReadBackView,
} from "../../src/mandate-editor";
import { Card, CardHeading, Code, Tag } from "../ui";

// A mandate in Countersign's own words (mandate-readback.ts) and one diff item, shared by the
// mandate in force (server) and the compiled draft (client). No hooks, so both can render it.

const RULE_BADGES = {
  allow: { label: "Allows", tone: "positive" },
  step_up: { label: "Holds", tone: DECISION_BADGES.step_up.tone },
  deny: { label: "Denies", tone: DECISION_BADGES.deny.tone },
} as const;

export function ReadBackCard({
  readBack,
  title,
  description,
  hash,
}: {
  readBack: ReadBackView;
  title: string;
  description: string;
  hash: string;
}) {
  return (
    <Card as="article" aria-label={title}>
      <CardHeading as="h3" title={title} description={description} />
      <ol className="flex flex-col">
        {readBack.rules.map((rule) => (
          <li key={rule.id} className="cs-rule flex flex-col gap-1 py-3.5">
            <span className="mb-0.5 flex flex-wrap items-center gap-2">
              <Tag tone={RULE_BADGES[rule.decide].tone}>{RULE_BADGES[rule.decide].label}</Tag>
              <Code>{rule.id}</Code>
            </span>
            <span className="max-w-(--layout-reading)">{rule.sentence}</span>
            {rule.checks !== null ? (
              <span className={`max-w-(--layout-reading) ${SUPPORT}`}>{rule.checks}</span>
            ) : null}
            {rule.reason !== null ? <span className={SUPPORT}>{rule.reason}</span> : null}
          </li>
        ))}
      </ol>
      <ul className="cs-quote flex flex-col gap-1.5 text-support">
        {[...readBack.limits, ...readBack.payees, ...readBack.always].map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className={SUPPORT}>
        {readBack.title}. Hash <span className={ID}>{hash}</span>
      </p>
    </Card>
  );
}

function Lines({ label, lines }: { label: string; lines: string[] }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className={SUPPORT}>{label}</span>
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </div>
  );
}

/** One change between the mandate in force and the draft: a row of the changes card. */
export function DiffRow({ item }: { item: DiffItemView }) {
  const badge = DIFF_LABELS[item.kind];
  return (
    <li aria-label={diffTitle(item)} className="flex flex-col gap-2.5 py-3.5 first:pt-0 last:pb-0">
      <span className="flex flex-wrap items-center gap-2">
        <Tag tone={badge.tone}>{badge.label}</Tag>
        <span className="font-control">{diffTitle(item)}</span>
      </span>
      {item.before !== null ? <Lines label={MANDATE_COPY.before} lines={item.before} /> : null}
      {item.after !== null ? <Lines label={MANDATE_COPY.after} lines={item.after} /> : null}
    </li>
  );
}
