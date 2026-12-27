import {
  Check,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  type LucideIcon,
  TriangleAlert,
} from "lucide-react";
import {
  type ButtonHTMLAttributes,
  Fragment,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
  useId,
} from "react";
import {
  type ButtonShape,
  type ButtonVariant,
  button,
  CARD,
  CARD_TITLE,
  FACTS,
  STROKE,
  SUPPORT,
} from "../src/controls";

// The console's pieces, built from Meniscus's Button, Tag, Card, Toolbar, Field, SettingRow and
// Notice (Meniscus Design/components). No server-only imports, so client components can use them.

export type Tone = "neutral" | "positive" | "info" | "warning" | "danger";

const TAGS: Record<Tone, string> = {
  neutral: "mn-tag",
  positive: "mn-tag mn-tag--positive",
  info: "mn-tag mn-tag--info",
  warning: "mn-tag mn-tag--warning",
  danger: "mn-tag mn-tag--danger",
};

/** A small coloured word for a state. The word carries the meaning and the colour repeats it. */
export function Tag({
  tone,
  live = false,
  icon: Icon,
  children,
}: {
  tone: Tone;
  /** Something is still running: a dot breathes beside the word. */
  live?: boolean;
  icon?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <span className={TAGS[tone]}>
      {live ? <span aria-hidden="true" className="cs-live" /> : null}
      {Icon ? <Icon strokeWidth={2.4} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

// A reason code or tool name wraps only after an underscore (a `<wbr>` there), or moves whole to
// its own line; it breaks mid-word only when it can't fit a line by itself.
function breakAtUnderscores(children: ReactNode): ReactNode {
  if (typeof children !== "string" || !children.includes("_")) return children;
  const parts = children.split("_");
  return parts.map((part, i) =>
    i < parts.length - 1 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: the parts of one fixed string never reorder
      <Fragment key={i}>
        {part}_<wbr />
      </Fragment>
    ) : (
      part
    ),
  );
}

export const Code = ({ children }: { children: ReactNode }) => (
  <code className="cs-code">{breakAtUnderscores(children)}</code>
);

export function Spinner({ size = 17 }: { size?: number }) {
  return (
    <LoaderCircle size={size} strokeWidth={2.4} aria-hidden="true" className="mn-spin flex-none" />
  );
}

export function Working({ label }: { label: string }) {
  return (
    <p role="status" className={`flex items-center gap-2 ${SUPPORT}`}>
      <Spinner />
      {label}
    </p>
  );
}

/**
 * Meniscus's Button. While it's busy its label becomes a spinner and then a tick, with no change
 * in width; `busyLabel` is what a screen reader hears meanwhile.
 */
export function Button({
  variant = "plain",
  shape,
  icon: Icon,
  state = "idle",
  busyLabel,
  className = "",
  type = "button",
  children,
  ...rest
}: {
  variant?: ButtonVariant;
  shape?: ButtonShape;
  icon?: LucideIcon;
  state?: "idle" | "busy" | "done";
  busyLabel?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      data-state={state}
      aria-busy={state === "busy" || undefined}
      className={`${button(variant, shape)} ${className}`.trim()}
      {...rest}
    >
      {Icon ? <Icon strokeWidth={STROKE} aria-hidden="true" /> : null}
      {shape === "icon" ? children : <span>{children}</span>}
      {state === "busy" ? (
        <span className="mn-button__over">
          <Spinner size={20} />
          {busyLabel ? <span className="sr-only">{busyLabel}</span> : null}
        </span>
      ) : null}
      {state === "done" ? (
        <span className="mn-button__over">
          <Check size={20} strokeWidth={2.8} aria-hidden="true" />
        </span>
      ) : null}
    </button>
  );
}

const ALERTS = {
  neutral: "cs-alert",
  positive: "cs-alert cs-alert--positive",
  info: "cs-alert cs-alert--info",
  warning: "cs-alert cs-alert--warning",
  danger: "cs-alert cs-alert--danger",
} as const;

/** A quiet line with an icon or, with `tone`, a tinted one that's announced as a status. */
export function Notice({ tone, children }: { tone?: "positive" | "warning"; children: ReactNode }) {
  if (tone !== undefined) {
    const Icon = tone === "positive" ? CircleCheck : TriangleAlert;
    return (
      <p role="status" className={ALERTS[tone]}>
        <Icon strokeWidth={STROKE} aria-hidden="true" />
        <span>{children}</span>
      </p>
    );
  }
  return (
    <p className="flex max-w-(--layout-reading) items-start gap-2.5 text-ink-muted">
      <CircleAlert size={17} strokeWidth={STROKE} aria-hidden="true" className="mt-0.5 flex-none" />
      <span>{children}</span>
    </p>
  );
}

/** A tinted line for something that went wrong, announced at once. */
export function Problem({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className={ALERTS.danger}>
      <CircleAlert strokeWidth={STROKE} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/**
 * A page: the glass toolbar with its title, then the content on the plain page. In a window with a
 * toolbar the toolbar's title is the page's title (DESIGN.md, Type). The description
 * opens the page under it, because a 56px toolbar has no room for a sentence.
 */
export function Page({
  title,
  description,
  back,
  middle,
  actions,
  children,
}: {
  /** `null` when the page's own card holds its heading, as the sign-in does. */
  title: ReactNode;
  description?: ReactNode;
  /** A round back button, before the title. */
  back?: ReactNode;
  /** A view switch. Under 900px it opens the page instead. */
  middle?: ReactNode;
  /** Actions on the right, the one primary button last. */
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <header data-meniscus="bar" className="mn-bar cs-bar">
        {back}
        <div className="mn-bar__t">
          {title !== null ? <h1 className={CARD_TITLE}>{title}</h1> : null}
        </div>
        {middle ? <div className="max-side:hidden">{middle}</div> : null}
        {actions ? <div className="mn-bar__e">{actions}</div> : null}
      </header>
      <div data-meniscus="page" className="cs-body">
        {description ? (
          <p className="-mt-1 max-w-(--layout-reading) text-ink-muted">{description}</p>
        ) : null}
        {middle ? <div className="side:hidden">{middle}</div> : null}
        {children}
      </div>
    </>
  );
}

/** Page sections, one under the other. */
export function Sections({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-7">{children}</div>;
}

/** A titled part of a page. With no title it has no heading, and `label` names it instead. */
export function Section({
  id,
  title,
  description,
  actions,
  label,
  children,
}: {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  label?: string;
  children: ReactNode;
}) {
  const generated = useId();
  const headingId = id ? `${id}-heading` : generated;
  if (!title) {
    return (
      <section id={id} aria-label={label} className="min-w-0">
        {children}
      </section>
    );
  }
  return (
    <section id={id} aria-labelledby={headingId} className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <h2 id={headingId} className={CARD_TITLE}>
            {title}
          </h2>
          {description ? (
            <p className={`max-w-(--layout-reading) ${SUPPORT}`}>{description}</p>
          ) : null}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

/** A white card on the page. Never inside another card. */
export function Card({
  as: Element = "div",
  className = "",
  children,
  ...rest
}: {
  as?: "div" | "section" | "article" | "form";
  className?: string;
  children: ReactNode;
} & Pick<
  HTMLAttributes<HTMLElement>,
  "id" | "role" | "aria-label" | "aria-labelledby" | "aria-live"
>) {
  return (
    <Element data-meniscus="card" className={`${CARD} ${className}`.trim()} {...rest}>
      {children}
    </Element>
  );
}

/** A card's title, a note under it, and something at its far end. */
export function CardHeading({
  title,
  description,
  end,
  as: Heading = "h2",
  id,
}: {
  title: ReactNode;
  description?: ReactNode;
  end?: ReactNode;
  as?: "h2" | "h3";
  id?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <Heading id={id} className={CARD_TITLE}>
          {title}
        </Heading>
        {description ? <p className={`mt-0.5 ${SUPPORT}`}>{description}</p> : null}
      </div>
      {end}
    </div>
  );
}

/** Label and value rows. A row with no value isn't drawn. */
export function Facts({ rows }: { rows: { label: ReactNode; value: ReactNode; key?: string }[] }) {
  return (
    <dl className={FACTS}>
      {rows
        .filter((row) => row.value !== null && row.value !== undefined)
        .map((row) => (
          <div key={row.key ?? String(row.label)}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
    </dl>
  );
}

/** Nothing here yet: an icon, a sentence and, if there's something to do, how to do it. */
export function Empty({
  icon: Icon,
  children,
  action,
}: {
  icon: LucideIcon;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="cs-empty">
      <span className="cs-dot [--cs-dot:46px]">
        <Icon strokeWidth={1.9} aria-hidden="true" />
      </span>
      <p>{children}</p>
      {action}
    </div>
  );
}

type FieldText = { label: string; hint?: ReactNode; error?: ReactNode; hideLabel?: boolean };

function FieldFrame({
  id,
  label,
  hint,
  error,
  hideLabel,
  className = "",
  children,
}: FieldText & { id: string; className?: string; children: ReactNode }) {
  return (
    <div className={`mn-field ${error ? "is-error" : ""} ${className}`.trim()}>
      <div className="mn-field__box">
        <label htmlFor={id} className={hideLabel ? "sr-only" : undefined}>
          {label}
        </label>
        {children}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mn-field__note">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mn-field__note">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const describedBy = (id: string, { error, hint }: FieldText) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

/** Meniscus's Field: the label above under a mouse, and inside the white pill under a finger. */
export function Field({
  id: given,
  label,
  hint,
  error,
  hideLabel,
  className,
  ...rest
}: FieldText & InputHTMLAttributes<HTMLInputElement>) {
  const generated = useId();
  const id = given ?? generated;
  return (
    <FieldFrame {...{ id, label, hint, error, hideLabel, className }}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, { label, error, hint })}
        {...rest}
      />
    </FieldFrame>
  );
}

/** The same field for more than a line of text. */
export function TextArea({
  id: given,
  label,
  hint,
  error,
  hideLabel,
  frameClassName,
  ...rest
}: FieldText & { frameClassName?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const generated = useId();
  const id = given ?? generated;
  return (
    <FieldFrame {...{ id, label, hint, error, hideLabel, className: frameClassName }}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, { label, error, hint })}
        {...rest}
        // It grows with what's typed, from the height its rows ask for.
        style={{ minHeight: `calc(${rest.rows ?? 4}lh + 20px)` }}
      />
    </FieldFrame>
  );
}
