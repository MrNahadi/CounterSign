"use client";

import { Play, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { button, CARD_TITLE, FIELD_ERROR, STROKE, SUPPORT } from "../src/controls";
import {
  launchScenario,
  type ResetSentence,
  requestReset,
  type ScenarioButton,
  type ScenarioCard as ScenarioCardView,
  START_COPY,
} from "../src/start-view";
import { Card, CardHeading, Notice, Spinner } from "./ui";

// The start page's two actions (ADR 0043): a scenario card that starts a run and opens it in the
// inbox, and the demo reset behind a confirm dialog. Both talk only to the console's own routes.
// Built from Meniscus's Card, Button and Dialog.

export function ScenarioCard({ card }: { card: ScenarioCardView }) {
  const router = useRouter();
  const id = useId();
  const [pending, setPending] = useState<ScenarioButton["mode"] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(mode: ScenarioButton["mode"]) {
    if (pending !== null) return;
    setPending(mode);
    setError(null);
    const result = await launchScenario(card.id, mode);
    if (result.ok) {
      // The button stays pending until the inbox opens.
      router.push(result.href);
      return;
    }
    setPending(null);
    setError(result.message);
    if (result.signedOut) router.refresh();
  }

  return (
    <Card as="article" className="h-full" aria-labelledby={`${id}-title`}>
      <CardHeading as="h3" id={`${id}-title`} title={card.title} description={card.line} />
      <p>{card.lookFor}</p>
      <div className="mt-auto flex flex-col gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          {card.buttons.map((choice) => (
            <button
              key={choice.mode}
              type="button"
              onClick={() => run(choice.mode)}
              disabled={pending !== null}
              aria-busy={pending === choice.mode ? true : undefined}
              aria-describedby={error !== null ? `${id}-error` : undefined}
              className={button(choice.variant === "primary" ? "primary" : "plain")}
            >
              {pending === choice.mode ? (
                <Spinner />
              ) : (
                <Play strokeWidth={STROKE} aria-hidden="true" />
              )}
              {choice.label}
            </button>
          ))}
        </div>
        {error !== null ? (
          <p id={`${id}-error`} role="alert" className={FIELD_ERROR}>
            {error}
          </p>
        ) : null}
      </div>
    </Card>
  );
}

const COPY = START_COPY.reset;

export function ResetDemo() {
  const router = useRouter();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ResetSentence | null>(null);

  async function confirm() {
    if (pending) return;
    setPending(true);
    const answer = await requestReset();
    setPending(false);
    dialog.current?.close();
    setResult({ sentence: answer.sentence, tone: answer.tone });
    router.refresh();
  }

  return (
    <Card as="section" aria-labelledby={`${id}-reset`}>
      <CardHeading id={`${id}-reset`} title={COPY.heading} description={COPY.line} />
      <button
        type="button"
        onClick={() => {
          setResult(null);
          dialog.current?.showModal();
        }}
        className={`${button("danger")} self-start`}
      >
        <RotateCcw strokeWidth={STROKE} aria-hidden="true" />
        {COPY.button}
      </button>
      {result !== null ? <Notice tone={result.tone}>{result.sentence}</Notice> : null}
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-desc`}
        // A reset under way can't be dismissed; its answer closes the dialog.
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        className="mn-dialog"
      >
        <div aria-hidden="true" className="cs-grab" />
        <div className="mn-dialog__in">
          <h2 id={`${id}-title`} className={CARD_TITLE}>
            {COPY.dialogTitle}
          </h2>
          <p id={`${id}-desc`} className={`mt-1.5 ${SUPPORT}`}>
            {COPY.dialogDescription}
          </p>
          <div className="mn-dialog__end">
            <button
              type="button"
              disabled={pending}
              onClick={() => dialog.current?.close()}
              className={button("quiet")}
            >
              {COPY.cancel}
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={pending}
              aria-busy={pending ? true : undefined}
              className={button("danger")}
            >
              {pending ? <Spinner /> : <RotateCcw strokeWidth={STROKE} aria-hidden="true" />}
              {pending ? COPY.pending : COPY.confirm}
            </button>
          </div>
        </div>
      </dialog>
    </Card>
  );
}
