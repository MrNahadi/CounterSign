"use client";

import { ImagePlus, MessageSquarePlus, Send, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  BASELINE_NOTE,
  CHANNEL_OPTIONS,
  type ComposerField,
  checkPhoto,
  DEFAULT_MODE,
  MODE_OPTIONS,
  MODE_STORAGE_KEY,
  messageRequest,
  parseMode,
  SIMULATED_NOTE,
  sendMessage,
} from "../../src/composer";
import { button, CARD_TITLE, FIELD_ERROR, STROKE, SUPPORT } from "../../src/controls";
import { MAX_PHOTOS, type Mode } from "../../src/resolve-schemas";
import { Segmented } from "../segmented";
import { Button, Field, Notice, Page, Problem as ProblemLine, TextArea } from "../ui";

// The inbox's toolbar: the Protected | Baseline switch for the next message sent from this
// browser, and the "Simulate a message" dialog (a bottom sheet under 640px). Built from
// Meniscus's Segmented, Button, Field and Dialog.

const sizeLabel = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1048576).toFixed(1)} MB`;

type Problem = { field: ComposerField; problem: string } | null;

function SimulateDialog({
  dialogRef,
  mode,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  mode: Mode;
  onClose: () => void;
}) {
  const router = useRouter();
  const ids = useId();
  const id = (name: string) => `${ids}-${name}`;
  const fileInput = useRef<HTMLInputElement>(null);
  const [channel, setChannel] = useState<"email" | "chat">("email");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState<{ key: string; file: File }[]>([]);
  const nextKey = useRef(0);
  const [problem, setProblem] = useState<Problem>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const errorFor = (field: ComposerField) => (problem?.field === field ? problem.problem : null);

  function addPhotos(files: FileList | null) {
    if (files === null) return;
    const picked = [...files];
    if (fileInput.current) fileInput.current.value = "";
    if (photos.length + picked.length > MAX_PHOTOS) {
      setProblem({ field: "photos", problem: `Add up to ${MAX_PHOTOS} photos.` });
      return;
    }
    for (const file of picked) {
      const reason = checkPhoto(file);
      if (reason !== null) {
        setProblem({ field: "photos", problem: reason });
        return;
      }
    }
    setProblem(null);
    setPhotos([
      ...photos,
      ...picked.map((file) => {
        nextKey.current += 1;
        return { key: `photo-${nextKey.current}`, file };
      }),
    ]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setSendError(null);
    const read = await Promise.all(
      photos.map(async ({ file }) => ({
        name: file.name,
        type: file.type,
        size: file.size,
        bytes: new Uint8Array(await file.arrayBuffer()),
      })),
    );
    const composed = messageRequest(
      { channel, senderEmail, senderPhone, subject, body, photos: read },
      mode,
    );
    if (!composed.ok) {
      setProblem({ field: composed.field, problem: composed.problem });
      return;
    }
    setProblem(null);
    setPending(true);
    const sent = await sendMessage(composed.request);
    setPending(false);
    if (!sent.ok) {
      setSendError(sent.message);
      return;
    }
    setSubject("");
    setBody("");
    setPhotos([]);
    onClose();
    router.push(`/inbox?thread=${encodeURIComponent(sent.threadId)}`);
  }

  const modeLabel = MODE_OPTIONS.find((option) => option.value === mode)?.label ?? "";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={id("title")}
      aria-describedby={id("desc")}
      onClose={onClose}
      className="mn-dialog"
    >
      <div aria-hidden="true" className="cs-grab" />
      <form noValidate onSubmit={submit} className="mn-dialog__in">
        <h2 id={id("title")} className={CARD_TITLE}>
          Simulate a message
        </h2>
        <p id={id("desc")} className={`mt-1.5 ${SUPPORT}`}>
          {SIMULATED_NOTE} Resolve answers it in {modeLabel} mode.
        </p>

        <div className="mn-dialog__body">
          <div className="flex flex-col gap-1.5">
            <span className="mn-field__label">Channel</span>
            <Segmented
              label="Channel"
              options={CHANNEL_OPTIONS}
              value={channel}
              onChange={(next) => {
                setChannel(next);
                setProblem(null);
              }}
            />
          </div>

          <Field
            label="Sender's email"
            hint={
              channel === "chat" ? "A chat needs an email address or a phone number." : undefined
            }
            error={errorFor("senderEmail")}
            type="email"
            autoComplete="off"
            placeholder="customer@example.com"
            value={senderEmail}
            onChange={(event) => setSenderEmail(event.target.value)}
          />

          {channel === "chat" ? (
            <Field
              label="Sender's phone"
              error={errorFor("senderPhone")}
              type="tel"
              autoComplete="off"
              placeholder="+254 700 000000"
              value={senderPhone}
              onChange={(event) => setSenderPhone(event.target.value)}
            />
          ) : (
            <Field
              label="Subject"
              error={errorFor("subject")}
              type="text"
              autoComplete="off"
              maxLength={200}
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            />
          )}

          <TextArea
            label="Message"
            error={errorFor("body")}
            rows={5}
            maxLength={4000}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />

          <div className="flex flex-col items-start gap-1.5">
            <label htmlFor={id("photos")} className="mn-field__label">
              Photos
            </label>
            <input
              ref={fileInput}
              id={id("photos")}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              tabIndex={-1}
              aria-invalid={errorFor("photos") !== null ? true : undefined}
              aria-describedby={id("photos-help")}
              onChange={(event) => addPhotos(event.target.files)}
            />
            {photos.length > 0 ? (
              <ul className="flex w-full flex-col gap-1.5">
                {photos.map(({ key, file }) => (
                  <li key={key} className="cs-quote flex items-center gap-2.5 py-1! pr-1.5!">
                    <span className="min-w-0 flex-1 truncate">{file.name}</span>
                    <span className={`flex-none tabular-nums ${SUPPORT}`}>
                      {sizeLabel(file.size)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${file.name}`}
                      onClick={() => setPhotos(photos.filter((photo) => photo.key !== key))}
                      className={button("bare", "icon")}
                    >
                      <X strokeWidth={STROKE} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {photos.length < MAX_PHOTOS ? (
              <Button variant="quiet" icon={ImagePlus} onClick={() => fileInput.current?.click()}>
                Add photos
              </Button>
            ) : null}
            <p
              id={id("photos-help")}
              className={`ml-1 ${errorFor("photos") !== null ? FIELD_ERROR : SUPPORT}`}
            >
              {errorFor("photos") ?? `Up to ${MAX_PHOTOS} JPEG, PNG or WebP images, 2 MB each.`}
            </p>
          </div>

          {sendError !== null ? <ProblemLine>{sendError}</ProblemLine> : null}
        </div>

        <div className="mn-dialog__end">
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            icon={Send}
            disabled={pending}
            state={pending ? "busy" : "idle"}
          >
            Send message
          </Button>
        </div>
      </form>
    </dialog>
  );
}

/** The inbox page, with the switch and the dialog in its toolbar. */
export function InboxFrame({ back, children }: { back: ReactNode; children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(DEFAULT_MODE);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      setMode(parseMode(localStorage.getItem(MODE_STORAGE_KEY)));
    } catch {
      // Storage can be blocked; the default applies.
    }
  }, []);

  function chooseMode(next: Mode) {
    setMode(next);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice still applies on this page.
    }
  }

  function close() {
    if (dialogRef.current?.open) dialogRef.current.close();
    trigger.current?.focus();
  }

  return (
    <Page
      title="Inbox"
      back={back}
      middle={
        <Segmented
          label="Mode for the next message"
          options={MODE_OPTIONS}
          value={mode}
          onChange={chooseMode}
        />
      }
      actions={
        <button
          ref={trigger}
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className={button("primary", "compact")}
        >
          <MessageSquarePlus strokeWidth={STROKE} aria-hidden="true" />
          <span>Simulate a message</span>
        </button>
      }
    >
      {mode === "baseline" ? <Notice tone="warning">{BASELINE_NOTE}</Notice> : null}
      {children}
      <SimulateDialog dialogRef={dialogRef} mode={mode} onClose={close} />
    </Page>
  );
}
