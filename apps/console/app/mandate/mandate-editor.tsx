"use client";

import { FileSignature, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import { HALVES, LINK, SUPPORT } from "../../src/controls";
import {
  type Call,
  type CompileAnswerView,
  compileRules,
  flipView,
  MANDATE_COPY,
  MAX_RULES_CHARS,
  type Replay,
  replayDraft,
  replaySummary,
  type Signed,
  signDraft,
} from "../../src/mandate-editor";
import {
  Button,
  Card,
  CardHeading,
  Code,
  Notice,
  Problem,
  Section,
  Sections,
  Tag,
  TextArea,
  Working,
} from "../ui";
import { DiffRow, ReadBackCard } from "./read-back";

// The merchant's rules in plain English, compiled (PLAN E1), then read back, diffed against the
// mandate in force, replayed against the audit log's decisions and signed as the next version
// (PLAN E2). The rules sit beside the mandate in force from
// 1100px, and a draft opens under both. Built from Meniscus's Field, Button, Tag and Card.

function Flips({ replay }: { replay: Call<Replay> | null }) {
  if (replay === null) return <Working label={MANDATE_COPY.replaying} />;
  if (!replay.ok) return <Notice>{replay.message}</Notice>;
  const flips = replay.value.flips.map(flipView);
  return (
    <Card>
      <div className="flex flex-col gap-1.5" aria-live="polite">
        {replaySummary(replay.value).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      {flips.length > 0 ? (
        <ul className="flex flex-col">
          {flips.map((flip) => (
            <li
              key={flip.key}
              aria-label={`${flip.title} ${flip.amount}`}
              className="cs-rule flex flex-col gap-2 py-3.5 last:pb-0"
            >
              <span className="flex flex-wrap items-center gap-2">
                <Code>{flip.title}</Code>
                <span className="font-control tabular-nums">{flip.amount}</span>
                <Tag tone={flip.before.tone}>{flip.before.label}</Tag>
                <span className="text-ink-muted">to</span>
                <Tag tone={flip.after.tone}>{flip.after.label}</Tag>
              </span>
              {flip.reasons.length > 0 ? (
                <ul className="flex flex-col gap-1">
                  {flip.reasons.map((reason) => (
                    <li key={reason.code}>
                      {reason.detail} <Code>{reason.code}</Code>
                    </li>
                  ))}
                </ul>
              ) : null}
              <span className={SUPPORT}>
                {flip.ticket !== null ? `Ticket ${flip.ticket}. ` : ""}
                <Link href={flip.href} className={LINK}>
                  Decision #{flip.key}
                </Link>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}

function SignPanel({ draft }: { draft: CompileAnswerView }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Call<Signed> | null>(null);
  const version = draft.mandate.version;

  async function sign() {
    if (pending) return;
    setPending(true);
    const signed = await signDraft(draft.mandate, draft.base.hash);
    setPending(false);
    if (!signed.ok && signed.signedOut === true) router.refresh();
    setResult(signed);
  }

  return (
    <Card>
      <p>{MANDATE_COPY.signLine(version)}</p>
      {result !== null && !result.ok ? <Problem>{result.message}</Problem> : null}
      {result?.ok === true ? (
        <Notice tone="positive">
          {result.value.already_signed
            ? MANDATE_COPY.alreadySigned(result.value.version, result.value.seq)
            : MANDATE_COPY.signed(result.value.version, result.value.seq)}{" "}
          <Link href="/audit" className={LINK}>
            {MANDATE_COPY.openAuditLog}
          </Link>
        </Notice>
      ) : (
        <Button
          variant="primary"
          icon={FileSignature}
          onClick={sign}
          disabled={pending}
          state={pending ? "busy" : "idle"}
          busyLabel={MANDATE_COPY.signing}
          className="self-end max-rail:w-full"
        >
          {MANDATE_COPY.sign(version)}
        </Button>
      )}
    </Card>
  );
}

function Draft({ draft, replay }: { draft: CompileAnswerView; replay: Call<Replay> | null }) {
  const { items, unchangedRules } = draft.diff;
  return (
    <Sections>
      <Section id="read-back" title={MANDATE_COPY.readBack} description={MANDATE_COPY.modelLine}>
        <div className="cs-stack">
          <ReadBackCard
            readBack={draft.readBack}
            title={`Version ${draft.mandate.version} (draft)`}
            description={MANDATE_COPY.readBackLine}
            hash={draft.hash}
          />
          {draft.leftOut.length > 0 ? (
            <Card aria-label={MANDATE_COPY.leftOut}>
              <CardHeading
                as="h3"
                title={MANDATE_COPY.leftOut}
                description={MANDATE_COPY.leftOutLine}
              />
              <ul className="flex list-disc flex-col gap-1 pl-5">
                {draft.leftOut.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      </Section>
      <Section
        id="changes"
        title={MANDATE_COPY.changes}
        description={MANDATE_COPY.unchangedRules(unchangedRules)}
      >
        {items.length === 0 ? (
          <Notice>{MANDATE_COPY.noChanges}</Notice>
        ) : (
          <Card>
            <ul className="flex flex-col divide-y divide-well">
              {items.map((item) => (
                <DiffRow key={`${item.area}-${item.id}`} item={item} />
              ))}
            </ul>
          </Card>
        )}
      </Section>
      <Section id="flips" title={MANDATE_COPY.flips} description={MANDATE_COPY.flipsLine}>
        <Flips replay={replay} />
      </Section>
      <Section id="sign" title={MANDATE_COPY.sign(draft.mandate.version)}>
        <SignPanel key={draft.hash} draft={draft} />
      </Section>
    </Sections>
  );
}

export function MandateEditor({ inForce }: { inForce: ReactNode }) {
  const router = useRouter();
  const [rules, setRules] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<CompileAnswerView | null>(null);
  const [replay, setReplay] = useState<Call<Replay> | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError(null);
    setPending(true);
    const compiled = await compileRules(rules);
    setPending(false);
    if (!compiled.ok) {
      if (compiled.signedOut === true) router.refresh();
      setError(compiled.message);
      return;
    }
    setDraft(compiled.value);
    setReplay(null);
    setReplay(await replayDraft(compiled.value.mandate));
  }

  return (
    <Sections>
      <div className={HALVES}>
        <div className="flex min-w-0 flex-col gap-7 panel:order-2">
          <Section id="change" title={MANDATE_COPY.changeTitle}>
            <Card as="section" aria-label={MANDATE_COPY.rulesLabel}>
              <form noValidate onSubmit={submit} className="flex flex-col gap-4">
                <TextArea
                  label={MANDATE_COPY.rulesLabel}
                  hint={MANDATE_COPY.rulesHelp}
                  rows={9}
                  maxLength={MAX_RULES_CHARS}
                  value={rules}
                  onChange={(event) => setRules(event.target.value)}
                />
                {error !== null ? <Problem>{error}</Problem> : null}
                <Button
                  type="submit"
                  variant="primary"
                  icon={Sparkles}
                  disabled={pending}
                  state={pending ? "busy" : "idle"}
                  busyLabel={MANDATE_COPY.compiling}
                  className="self-end max-rail:w-full"
                >
                  {MANDATE_COPY.compile}
                </Button>
              </form>
            </Card>
          </Section>
        </div>
        {inForce}
      </div>
      {draft !== null ? <Draft key={draft.hash} draft={draft} replay={replay} /> : null}
    </Sections>
  );
}
