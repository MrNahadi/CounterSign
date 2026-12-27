"use client";

import { ArrowUp, ImagePlus, Info, Store, X } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import {
  CHAT_CONTROLS,
  CHAT_NOTICE,
  CHAT_POLL_MS,
  CHAT_SIGNED_OUT,
  CHAT_STORAGE_KEY,
  CHAT_WORKING,
  type ChatEntry,
  type ChatField,
  type ChatView,
  chatRequest,
  emailProblem,
  loadChat,
  parseStoredChat,
  sendChat,
} from "../../src/chat";
import { checkPhoto, MODE_STORAGE_KEY, parseMode } from "../../src/composer";
import { button, CARD_TITLE, FIELD_ERROR, STROKE, SUPPORT } from "../../src/controls";
import { Card, CardHeading, Field, Problem as ProblemLine, Spinner } from "../ui";

// The customer's simulated chat, laid out for a phone: one column at touch sizes, on any screen.
// The shop's name sits in a glass bar and the message box in a floating glass pill, as Meniscus's
// Toolbar and tab bar do. Shows messages and replies only, never what Resolve did.

type Problem = { field: ChatField; problem: string } | null;

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeChat(value: { email: string; threadId: string | null } | null) {
  try {
    if (value === null) localStorage.removeItem(CHAT_STORAGE_KEY);
    else localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage can be blocked; the chat still works on this page.
  }
}

function Entry({ entry }: { entry: ChatEntry }) {
  if (entry.kind === "customer") {
    return (
      <li className="flex flex-col items-end gap-1.5">
        {entry.photos.map((photo) => (
          // biome-ignore lint/performance/noImgElement: the photo comes from the console's own route, at its stored size
          <img
            key={photo.id}
            src={photo.src}
            alt="What you sent"
            className="max-h-48 max-w-[75%] rounded-card object-cover"
          />
        ))}
        <p className="cs-bubble cs-bubble--own">{entry.body}</p>
      </li>
    );
  }
  if (entry.kind === "reply") {
    return (
      <li className="flex flex-col items-start gap-1.5">
        <span className={`ml-4 ${SUPPORT}`}>Resolve</span>
        <p className="cs-bubble">{entry.text}</p>
      </li>
    );
  }
  if (entry.kind === "working") {
    return (
      <li className={SUPPORT}>
        <span role="status" className="ml-4 inline-flex items-center gap-2">
          <Spinner />
          {CHAT_WORKING}
        </span>
      </li>
    );
  }
  return (
    <li className={`mx-4 flex items-start gap-2 ${SUPPORT}`}>
      <Info size={17} strokeWidth={STROKE} aria-hidden="true" className="mt-0.5 flex-none" />
      {entry.text}
    </li>
  );
}

export function CustomerChat() {
  const ids = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState("");
  const [threadId, setThreadId] = useState<string | null>(null);
  const [view, setView] = useState<ChatView | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [body, setBody] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [problem, setProblem] = useState<Problem>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [signedOut, setSignedOut] = useState(false);

  useEffect(() => {
    const stored = parseStoredChat(readStorage(CHAT_STORAGE_KEY));
    if (stored !== null) {
      setEmail(stored.email);
      setThreadId(stored.threadId);
    }
  }, []);

  const working = view?.working ?? false;
  // biome-ignore lint/correctness/useExhaustiveDependencies: `reload` asks for a fresh read after a send
  useEffect(() => {
    if (threadId === null) return;
    let cancelled = false;
    async function read(id: string) {
      const result = await loadChat(id);
      if (cancelled) return;
      if (result.ok) {
        setView(result.view);
        setLoadError(null);
        return;
      }
      if (result.signedOut) {
        setSignedOut(true);
        return;
      }
      setLoadError(result.message);
      if (result.missing) {
        setThreadId(null);
        setView(null);
        if (email !== null) writeChat({ email, threadId: null });
      }
    }
    void read(threadId);
    const timer = working ? setInterval(() => void read(threadId), CHAT_POLL_MS) : null;
    return () => {
      cancelled = true;
      if (timer !== null) clearInterval(timer);
    };
  }, [threadId, working, reload, email]);

  const entryCount = view?.entries.length ?? 0;
  useEffect(() => {
    if (entryCount > 0) end.current?.scrollIntoView({ block: "end" });
  }, [entryCount]);

  const id = (name: string) => `${ids}-${name}`;
  const invalid = (field: ChatField) => ({
    "aria-invalid": problem?.field === field ? true : undefined,
    "aria-describedby": problem?.field === field ? id("problem") : undefined,
  });

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = emailProblem(emailDraft);
    if (reason !== null) {
      setProblem({ field: "email", problem: reason });
      return;
    }
    const chosen = emailDraft.trim();
    setProblem(null);
    setEmail(chosen);
    setThreadId(null);
    setView(null);
    writeChat({ email: chosen, threadId: null });
  }

  function startOver() {
    writeChat(null);
    setEmailDraft(email ?? "");
    setEmail(null);
    setThreadId(null);
    setView(null);
    setLoadError(null);
    setSendError(null);
    setProblem(null);
    setBody("");
    setPhoto(null);
  }

  function pickPhoto(files: FileList | null) {
    const file = files?.[0];
    if (fileInput.current) fileInput.current.value = "";
    if (file === undefined) return;
    const reason = checkPhoto(file);
    if (reason !== null) {
      setProblem({ field: "photo", problem: reason });
      return;
    }
    setProblem(null);
    setPhoto(file);
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || email === null) return;
    setSendError(null);
    const picked =
      photo === null
        ? null
        : {
            name: photo.name,
            type: photo.type,
            size: photo.size,
            bytes: new Uint8Array(await photo.arrayBuffer()),
          };
    const mode = parseMode(readStorage(MODE_STORAGE_KEY));
    const composed = chatRequest({ email, body, photo: picked, threadId }, mode);
    if (!composed.ok) {
      setProblem({ field: composed.field, problem: composed.problem });
      return;
    }
    setProblem(null);
    setPending(true);
    const sent = await sendChat(composed.request);
    setPending(false);
    if (!sent.ok) {
      if (sent.signedOut) setSignedOut(true);
      else setSendError(sent.message);
      return;
    }
    setBody("");
    setPhoto(null);
    setThreadId(sent.threadId);
    writeChat({ email, threadId: sent.threadId });
    setReload((n) => n + 1);
  }

  return (
    <div data-size="touch" className="cs-chat">
      <header data-meniscus="bar" className="mn-bar cs-chat__bar">
        <span className="cs-dot">
          <Store strokeWidth={STROKE} aria-hidden="true" />
        </span>
        <div className="mn-bar__t">
          <h1 className={CARD_TITLE}>Kikapu Studio</h1>
        </div>
        {email !== null ? (
          <div className="mn-bar__e">
            <button type="button" onClick={startOver} className={CHAT_CONTROLS.startOver}>
              Start over
            </button>
          </div>
        ) : null}
      </header>

      <main className="cs-chat__page">
        <p className={`mx-4 text-center ${SUPPORT}`}>{CHAT_NOTICE}</p>
        {signedOut ? (
          <Card>
            <p role="alert">{CHAT_SIGNED_OUT}</p>
            <Link href="/" className={`self-start ${button("plain")}`}>
              Go to the start page
            </Link>
          </Card>
        ) : email === null ? (
          <Card>
            <CardHeading
              title="Chat with the shop"
              description="Ask about an order, a delivery or a refund. Resolve, the shop's assistant, replies here."
            />
            <form noValidate onSubmit={start} className="flex flex-col gap-4">
              <Field
                label="Your email"
                hint="Use the address you paid with, so the shop can find your order."
                error={problem?.field === "email" ? problem.problem : null}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={emailDraft}
                onChange={(event) => setEmailDraft(event.target.value)}
              />
              <button type="submit" className={CHAT_CONTROLS.start}>
                Start chat
              </button>
            </form>
          </Card>
        ) : (
          <>
            <p className={`text-center ${SUPPORT}`}>Chatting as {email}</p>
            {view === null || view.entries.length === 0 ? (
              <p className="mx-4 mt-10 text-center text-balance text-ink-muted">
                Write your first message below. Add a photo if something arrived damaged.
              </p>
            ) : (
              <ol aria-label="Messages" aria-live="polite" className="flex flex-col gap-4">
                {view.entries.map((entry) => (
                  <Entry key={`${entry.kind}-${entry.key}`} entry={entry} />
                ))}
              </ol>
            )}
            {loadError !== null ? <ProblemLine>{loadError}</ProblemLine> : null}
            <div ref={end} className="scroll-mb-28" />
          </>
        )}
      </main>

      {!signedOut && email !== null ? (
        <form noValidate onSubmit={send} className="cs-composer">
          {sendError !== null ? <ProblemLine>{sendError}</ProblemLine> : null}
          <div className="cs-composer__pill">
            {problem !== null && problem.field !== "email" ? (
              <p id={id("problem")} role="alert" className={`px-3 pt-2 ${FIELD_ERROR}`}>
                {problem.problem}
              </p>
            ) : null}
            {photo !== null ? (
              <div className="flex items-center gap-2 pl-3">
                <span className={`min-w-0 flex-1 truncate ${SUPPORT}`}>{photo.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${photo.name}`}
                  onClick={() => setPhoto(null)}
                  className={CHAT_CONTROLS.removePhoto}
                >
                  <X strokeWidth={STROKE} aria-hidden="true" />
                </button>
              </div>
            ) : null}
            <div className="flex items-center gap-1.5">
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(event) => pickPhoto(event.target.files)}
              />
              <button
                type="button"
                aria-label="Add a photo"
                disabled={photo !== null}
                onClick={() => fileInput.current?.click()}
                className={CHAT_CONTROLS.attach}
                {...invalid("photo")}
              >
                <ImagePlus strokeWidth={STROKE} aria-hidden="true" />
              </button>
              <label htmlFor={id("body")} className="sr-only">
                Message
              </label>
              <input
                id={id("body")}
                type="text"
                autoComplete="off"
                enterKeyHint="send"
                maxLength={4000}
                placeholder="Message"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                className="cs-composer__input"
                {...invalid("body")}
              />
              <button
                type="submit"
                aria-label="Send message"
                aria-busy={pending ? true : undefined}
                disabled={pending}
                className={CHAT_CONTROLS.send}
              >
                {pending ? <Spinner size={20} /> : <ArrowUp strokeWidth={2.4} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </form>
      ) : null}
    </div>
  );
}
