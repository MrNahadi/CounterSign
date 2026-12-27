import { readFileSync } from "node:fs";
import { join } from "node:path";

// Reads the shipped CSS the way a browser would, for the tests that hold a control to a size. A
// `mn-` or `cs-` class carries no number, so the height is looked up in meniscus.css and app.css,
// the strongest rule wins, and its variables are followed down to a token's pixels.

const dir = join(import.meta.dirname, "..", "css");
const read = (name: string) =>
  readFileSync(join(dir, name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** A finger gets the touch sizes; a mouse gets the desktop ones. */
export type Pointer = "touch" | "mouse";

type Rule = { selector: string; body: string; media: string | null };

function rulesOf(css: string, media: string | null = null): Rule[] {
  const rules: Rule[] = [];
  let at = 0;
  while (at < css.length) {
    const open = css.indexOf("{", at);
    if (open === -1) break;
    let depth = 1;
    let end = open + 1;
    while (end < css.length && depth > 0) {
      if (css[end] === "{") depth++;
      else if (css[end] === "}") depth--;
      end++;
    }
    const selector = css.slice(at, open).trim();
    const body = css.slice(open + 1, end - 1);
    if (selector.startsWith("@media")) rules.push(...rulesOf(body, selector));
    else if (!selector.startsWith("@")) {
      for (const one of selector.split(",")) rules.push({ selector: one.trim(), body, media });
    }
    at = end;
  }
  return rules;
}

const kit = rulesOf(read("meniscus.css"));
const ours = rulesOf(read("app.css"));
/** Every rule of the two component sheets, in the order the page loads them. */
export const componentRules: Rule[] = [...kit, ...ours];

function custom(rules: Rule[], selector: string): [string, string][] {
  return rules
    .filter((rule) => rule.selector === selector && rule.media === null)
    .flatMap((rule) =>
      [...rule.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)].map((match): [string, string] => [
        match[1] ?? "",
        (match[2] ?? "").trim(),
      ]),
    );
}

const tokens = custom(rulesOf(read("tokens.css")), ":root");
const variables: Record<Pointer, Map<string, string>> = {
  touch: new Map([...tokens, ...custom(kit, ":root")]),
  mouse: new Map([...tokens, ...custom(kit, ":root"), ...custom(kit, '[data-size="desktop"]')]),
};

/** A length in pixels, with its variables followed. Not a number if it isn't a plain length. */
export function pixels(value: string, pointer: Pointer): number {
  const name = /^var\((--[\w-]+)\)$/.exec(value.trim())?.[1];
  if (name !== undefined) return pixels(variables[pointer].get(name) ?? "", pointer);
  const length = /^([\d.]+)px$/.exec(value.trim())?.[1];
  return length === undefined ? Number.NaN : Number(length);
}

/**
 * What a recipe's classes set `property` to outside any media query, on an element of this tag.
 * Only `.class` and `tag.class` selectors count, and `tag.class` beats `.class`, as in a browser.
 */
export function declared(classes: string, property: string, tag = "button"): string | null {
  const names = new Set(classes.split(/\s+/).filter(Boolean));
  let best: { value: string; strength: number } | null = null;
  for (const rule of componentRules) {
    if (rule.media !== null) continue;
    const match = /^([a-z]*)\.([\w-]+)$/.exec(rule.selector);
    if (match === null || !names.has(match[2] ?? "")) continue;
    if (match[1] !== "" && match[1] !== tag) continue;
    const value = new RegExp(`(?:^|[;\\s])${property}\\s*:\\s*([^;]+)`).exec(rule.body)?.[1];
    if (value === undefined) continue;
    const strength = match[1] === "" ? 1 : 2;
    if (best === null || strength >= best.strength) best = { value: value.trim(), strength };
  }
  return best?.value ?? null;
}

/** The height a recipe gives an element, in pixels, for one pointer. */
export function heightOf(classes: string, pointer: Pointer, tag = "button"): number {
  const utility = /(?:^|\s)(?:h|size)-(\d+(?:\.\d+)?)(?=\s|$)/.exec(classes)?.[1];
  if (utility !== undefined) return Number(utility) * 4;
  return pixels(declared(classes, "height", tag) ?? "", pointer);
}
