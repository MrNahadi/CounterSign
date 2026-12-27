"use client";

import { KeyRound, LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import { APPROVALS_COPY, CONTROL_CLASSES, signIn } from "../src/approvals-view";
import { CARD_TITLE, STACK, STROKE, SUPPORT } from "../src/controls";
import { Card, Field, Page, Spinner } from "./ui";

// The approver sign-in (ADR 0032), shared by every page the approvals cookie opens: the
// approvals board, the decisions and the audit log. Each page gives its title and its own line of
// copy. The key goes to the console's session route and is never stored in the browser.

export function SignIn({
  title,
  line,
  message,
  level = 1,
  before,
}: {
  title: string;
  line: string;
  // A sentence to show first, such as "Sign in again.", or null.
  message: string | null;
  // 1 is a page of its own; 2 sits inside a page that has its own title (the start page).
  level?: 1 | 2;
  // Shown above the title, such as a refused phone pairing code.
  before?: ReactNode;
}) {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(message);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    const result = await signIn(key);
    setPending(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setKey("");
    setError(null);
    router.refresh();
  }

  // On a page of its own the toolbar already says the page's name, but it's the card a visitor
  // reads first, so the card carries the heading and the toolbar stays empty of one.
  const Heading = level === 1 ? "h1" : "h2";
  const fields = (
    <Card as="section" className="w-full max-w-(--layout-dialog)">
      <span className="cs-dot [--cs-dot:46px]">
        <KeyRound strokeWidth={STROKE} aria-hidden="true" />
      </span>
      <div>
        <Heading className={CARD_TITLE}>{title}</Heading>
        <p className={`mt-0.5 ${SUPPORT}`}>{line}</p>
      </div>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field
          label={APPROVALS_COPY.keyLabel}
          type="password"
          autoComplete="current-password"
          spellCheck={false}
          value={key}
          onChange={(event) => setKey(event.target.value)}
          error={error}
        />
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending ? true : undefined}
          className={CONTROL_CLASSES.signIn}
        >
          {pending ? <Spinner size={19} /> : <LogIn strokeWidth={STROKE} aria-hidden="true" />}
          {APPROVALS_COPY.signIn}
        </button>
      </form>
    </Card>
  );
  if (level === 2) {
    return (
      <section className={STACK}>
        {before}
        {fields}
      </section>
    );
  }
  return (
    <Page title={null}>
      <div className="mx-auto mt-[8dvh] flex w-full max-w-(--layout-dialog) flex-col gap-3.5">
        {before}
        {fields}
      </div>
    </Page>
  );
}
