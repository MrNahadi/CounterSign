// Meniscus class recipes for the console (Meniscus Design/DESIGN.md, ADR 0048). Plain strings with
// no dependencies, so view modules, ui.tsx and client components can all use them.
//
// Sizes aren't in the names. A `mn-` class is 34px tall under a mouse and 44px under a finger,
// because its height is a token that follows the pointer (css/meniscus.css). The kit's classes and
// ours sit in the components layer, so a utility added after a recipe always wins over it.

export type ButtonVariant = "primary" | "plain" | "quiet" | "bare" | "danger";

/**
 * `icon` is a round icon-only button and needs an aria-label. `answer` is 44px at every size, for
 * the buttons that release or refuse money. `compact` keeps its icon and loses its words under
 * 640px, for a toolbar; wrap the words in a <span>.
 */
export type ButtonShape = "icon" | "answer" | "compact";

export function button(variant: ButtonVariant, shape?: ButtonShape): string {
  if (shape === "icon") {
    if (variant === "primary") return "mn-iconbutton mn-iconbutton--primary";
    return variant === "bare" ? "mn-iconbutton mn-iconbutton--bare" : "mn-iconbutton";
  }
  const base = `mn-button mn-button--${variant}`;
  if (shape === "answer") return `${base} mn-button--answer`;
  if (shape === "compact") return `${base} cs-compact`;
  return base;
}

// DESIGN.md Icons: Lucide at the kit's stroke. Controls size their own icons by the pointer.
export const STROKE = 2.1;

// Inline actions in text.
export const LINK = "cs-link";

// DESIGN.md Type: supporting text, a card's title, and the second line under either.
export const SUPPORT = "text-support text-ink-muted";
export const CARD_TITLE = "mn-title";
// DESIGN.md States: an error is a sentence that says what to do.
export const FIELD_ERROR = "text-support font-medium text-red-text";

// DESIGN.md Component specs: a card, and the space between blocks inside one.
export const CARD = "mn-card flex flex-col gap-3.5";
// DESIGN.md Space: cards in a stack.
export const STACK = "cs-stack";
// Someone's own words, set back into a card. Never a card in a card.
export const QUOTE = "cs-quote";
// Label and value rows.
export const FACTS = "cs-facts";

// DESIGN.md Component specs, Table: the card a table sits in scrolls sideways when it must.
// `LIST` turns each row into lines under 640px.
export const TABLE_LIST = "cs-table-list";
// DESIGN.md Type: numbers right-aligned and tabular.
export const NUMBER = "is-end";
// IDs, hashes and order numbers: Inter with tabular figures, breaking only when they must.
export const ID = "cs-id";

// DESIGN.md Desktop layout: forms and running text stop at 680px.
export const READING = "w-full max-w-(--layout-reading)";
// Cards beside a 300px details panel from 1100px, and a list beside what you chose from 900px.
export const SPLIT = "cs-split";
// The same with a form in the first column, which stops at the reading width.
export const SPLIT_FORM = "cs-split cs-split--form";
// The same with details taller than a window, which scroll with the page.
export const SPLIT_LONG = "cs-split cs-split--long";
export const PICK = "cs-pick";
// Two equal columns from 1100px.
export const HALVES = "cs-halves";
