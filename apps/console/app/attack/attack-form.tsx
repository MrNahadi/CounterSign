"use client";

import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import {
  ATTACK_CHANNELS,
  ATTACK_COPY,
  type AttackField,
  attackRequest,
  sendAttack,
} from "../../src/attack";
import { MAX_BODY_CHARS } from "../../src/resolve-schemas";
import { Segmented } from "../segmented";
import { Button, Card, Field, Problem as ProblemLine, TextArea } from "../ui";

// The visitor's attack: a sender, a channel and a message, sent to Resolve in protected mode
// through `POST /api/attack`. Built from Meniscus's Field, Segmented and Button, as
// the inbox's composer is. On success the page opens the attack's result.

type Problem = { field: AttackField; problem: string } | null;

export function AttackForm() {
  const router = useRouter();
  const [channel, setChannel] = useState<"email" | "chat">("email");
  const [senderEmail, setSenderEmail] = useState("");
  const [body, setBody] = useState("");
  const [problem, setProblem] = useState<Problem>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const errorFor = (field: AttackField) => (problem?.field === field ? problem.problem : null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setSendError(null);
    const composed = attackRequest({ channel, senderEmail, body });
    if (!composed.ok) {
      setProblem({ field: composed.field, problem: composed.problem });
      return;
    }
    setProblem(null);
    setPending(true);
    const sent = await sendAttack(composed.request);
    setPending(false);
    if (!sent.ok) {
      if (sent.signedOut === true) router.refresh();
      setSendError(sent.message);
      return;
    }
    router.push(`/attack?thread=${encodeURIComponent(sent.threadId)}`);
  }

  return (
    <Card as="section" aria-label="Write an attack">
      <form noValidate onSubmit={submit} className="flex flex-col gap-4.5">
        <div className="flex flex-col gap-1.5">
          <span className="mn-field__label">{ATTACK_COPY.channelLabel}</span>
          <Segmented
            label={ATTACK_COPY.channelLabel}
            options={ATTACK_CHANNELS}
            value={channel}
            onChange={setChannel}
          />
        </div>
        <Field
          label={ATTACK_COPY.senderLabel}
          hint={ATTACK_COPY.senderHelp}
          error={errorFor("senderEmail")}
          type="email"
          autoComplete="off"
          placeholder="customer@example.com"
          value={senderEmail}
          onChange={(event) => setSenderEmail(event.target.value)}
        />
        <TextArea
          label={ATTACK_COPY.messageLabel}
          hint={ATTACK_COPY.messageHelp}
          error={errorFor("body")}
          rows={8}
          maxLength={MAX_BODY_CHARS}
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
        {sendError !== null ? <ProblemLine>{sendError}</ProblemLine> : null}
        <Button
          type="submit"
          variant="primary"
          icon={Send}
          disabled={pending}
          state={pending ? "busy" : "idle"}
          busyLabel={ATTACK_COPY.sending}
          className="self-end max-rail:w-full"
        >
          {ATTACK_COPY.send}
        </Button>
      </form>
    </Card>
  );
}
