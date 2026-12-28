import { Inbox, type LucideIcon, Mail, MessageCircle, ShieldOff } from "lucide-react";
import Link from "next/link";
import { CARD_TITLE, ID, LINK, STACK, STROKE, SUPPORT } from "../../src/controls";
import {
  type MessageView,
  NO_CHECKS,
  type RunView,
  type StatusBadge,
  type ThreadListItem,
  type ThreadView,
  type ToolRow,
} from "../../src/inbox-view";
import { Card, CardHeading, Code, Empty, Notice, Tag, Working } from "../ui";

// The inbox's pieces, built from Meniscus's Card, ListRow and Tag.

const StatusBadgeView = ({ status }: { status: StatusBadge }) => (
  <Tag tone={status.tone} live={status.live}>
    {status.label}
  </Tag>
);

const CHANNEL_ICONS: Record<ThreadListItem["channel"], LucideIcon> = {
  email: Mail,
  chat: MessageCircle,
};

export function ThreadList({ items }: { items: ThreadListItem[] }) {
  if (items.length === 0) {
    return (
      <Card>
        <Empty icon={Inbox}>No messages yet. Simulated customer messages will appear here.</Empty>
      </Card>
    );
  }
  return (
    <ul data-meniscus="rows" className="cs-rows">
      {items.map((item) => {
        const Icon = CHANNEL_ICONS[item.channel];
        return (
          <li key={item.id}>
            <Link href={item.href} aria-current={item.selected ? "true" : undefined}>
              <span className="flex items-center gap-2">
                <Icon
                  size={15}
                  strokeWidth={STROKE}
                  className="flex-none opacity-70"
                  aria-label={item.channelLabel}
                />
                <span className="min-w-0 flex-1 truncate font-control">{item.sender}</span>
                <span className="cs-sub flex-none tabular-nums">{item.time}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="cs-sub min-w-0 flex-1 truncate">{item.title}</span>
                <StatusBadgeView status={item.status} />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Message({ message }: { message: MessageView }) {
  return (
    <Card as="article">
      <CardHeading
        as="h3"
        title={message.subject || message.sender}
        description={message.subject ? message.sender : undefined}
        end={<span className={`flex-none tabular-nums ${SUPPORT}`}>{message.time}</span>}
      />
      <p className="max-w-(--layout-reading) whitespace-pre-wrap break-words">{message.body}</p>
      {message.photos.length > 0 ? (
        <div className="flex flex-wrap gap-2.5">
          {message.photos.map((photo) => (
            <a key={photo.src} href={photo.src} target="_blank" rel="noreferrer">
              {/* biome-ignore lint/performance/noImgElement: photos come from Resolve through our own route, at their own size */}
              <img src={photo.src} alt={photo.alt} className="size-24 rounded-cell object-cover" />
            </a>
          ))}
        </div>
      ) : null}
    </Card>
  );
}

function ToolCall({ row }: { row: ToolRow }) {
  const paypal =
    row.decision === null
      ? []
      : [
          { label: "PayPal refund", id: row.refundId },
          { label: "PayPal invoice", id: row.invoiceId },
        ];
  return (
    <li className="cs-rule flex flex-col gap-2 py-3.5 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <Code>{row.name}</Code>
          {row.args.map((arg) => (
            <span key={arg.label} className={SUPPORT}>
              {arg.label} <span className={`text-ink ${ID}`}>{arg.value}</span>
            </span>
          ))}
        </div>
        {row.decision ? <Tag tone={row.decision.tone}>{row.decision.label}</Tag> : null}
      </div>
      {row.decision ? null : <p className={SUPPORT}>{row.result}</p>}
      {row.noChecks ? (
        <span>
          <Tag tone="warning" icon={ShieldOff}>
            {NO_CHECKS}
          </Tag>
        </span>
      ) : null}
      {row.decision && row.decision.reasons.length > 0 ? (
        <ul className="flex flex-col gap-1">
          {row.decision.reasons.map((reason) => (
            <li key={reason.code}>
              {reason.words} <Code>{reason.code}</Code>
            </li>
          ))}
        </ul>
      ) : null}
      {paypal.map(({ label, id }) =>
        id !== null ? (
          <p key={label} className={SUPPORT}>
            {label} <Code>{id}</Code>
          </p>
        ) : null,
      )}
      {row.decisionHref !== null ? (
        <Link href={row.decisionHref} className={`self-start ${LINK}`}>
          Claims vs records
        </Link>
      ) : null}
    </li>
  );
}

function Run({ run }: { run: RunView }) {
  const meta = [run.modeLabel, run.model, run.duration].filter((part) => part !== null);
  return (
    <section aria-label="Resolve's run" className={STACK}>
      <Card>
        <CardHeading
          as="h3"
          title="What Resolve did"
          description={<span className="tabular-nums">{meta.join(" · ")}</span>}
          end={<StatusBadgeView status={run.status} />}
        />
        {run.toolRows.length === 0 ? (
          <p className={SUPPORT}>No tool calls.</p>
        ) : (
          <ul className="flex flex-col">
            {run.toolRows.map((row) => (
              <ToolCall key={row.id} row={row} />
            ))}
          </ul>
        )}
      </Card>
      {run.outcome !== null ? <Notice>{run.outcome}</Notice> : null}
      {run.working ? <Working label="Resolve is working on this message." /> : null}
      {run.reply !== null ? (
        <Card as="article">
          <CardHeading as="h3" title="Resolve" />
          <p className="max-w-(--layout-reading) whitespace-pre-wrap break-words">{run.reply}</p>
        </Card>
      ) : null}
    </section>
  );
}

export function ThreadDetail({ view }: { view: ThreadView }) {
  return (
    <div className={STACK}>
      <header className="px-1 pt-1 pb-1.5">
        <h2 className={CARD_TITLE}>{view.title}</h2>
        <p className={SUPPORT}>
          {view.sender} · {view.channelLabel} · Simulated
        </p>
      </header>
      {view.entries.map((entry) =>
        entry.kind === "message" ? (
          <Message key={entry.message.id} message={entry.message} />
        ) : (
          <Run key={entry.run.id} run={entry.run} />
        ),
      )}
    </div>
  );
}
