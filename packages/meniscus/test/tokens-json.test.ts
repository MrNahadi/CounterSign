import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// `Meniscus Design/tokens.json` mirrors `css/tokens.css` (the kit's READ ME says it doesn't update
// by itself). A drift in any colour, type style, space, corner, shadow, spring or size fails here.

const dir = join(import.meta.dirname, "..", "..", "..", "Meniscus Design");
const css = readFileSync(join(dir, "css", "tokens.css"), "utf8");
const raw = readFileSync(join(dir, "tokens.json"), "utf8");

type Named = { name: string; value: string };
type Style = {
  name: string;
  fontSize: string;
  lineHeight: string;
  fontWeight: number;
  letterSpacing: string | number;
};
const GROUPS = [
  "color",
  "spacing",
  "radius",
  "shadow",
  "glass",
  "duration",
  "easing",
  "desktop",
  "touch",
  "layout",
] as const;
type Tokens = Record<(typeof GROUPS)[number], { tokens: Named[] }> & {
  type: { groups: { styles: Style[] }[] };
};

const tokens = (): Tokens => JSON.parse(raw) as Tokens;
const cssValue = (name: string): string | undefined =>
  new RegExp(`--${name}:\\s*([^;]+);`).exec(css)?.[1]?.trim();

describe("tokens.json", () => {
  for (const group of GROUPS) {
    it(`has every ${group} token at its CSS value`, () => {
      const list = tokens()[group].tokens;
      expect(list.length).toBeGreaterThan(2);
      for (const token of list) expect(token.value, token.name).toBe(cssValue(token.name));
    });
  }

  it("names every token the CSS sets, and no other", () => {
    const inCss = [...css.matchAll(/^\s*--([\w-]+):/gm)].map((match) => match[1]);
    const inJson = GROUPS.flatMap((group) => tokens()[group].tokens.map((token) => token.name));
    expect(inCss.filter((name) => name !== "font-sans").sort()).toEqual(inJson.sort());
  });

  it("has every type style at the size, line height and weight of its CSS class", () => {
    const styles = tokens().type.groups.flatMap((group) => group.styles);
    expect(styles.length).toBe(14);
    for (const style of styles) {
      const body = new RegExp(`^\\.${style.name} \\{([^}]*)\\}`, "m").exec(css)?.[1] ?? "";
      expect(body, style.name).toContain(`font-size: ${style.fontSize};`);
      expect(body, style.name).toContain(`line-height: ${style.lineHeight};`);
      expect(body, style.name).toContain(`font-weight: ${style.fontWeight};`);
    }
  });

  it("has no type style under 12px and none in capitals", () => {
    const styles = tokens().type.groups.flatMap((group) => group.styles);
    for (const style of styles) {
      expect(Number.parseFloat(style.fontSize), style.name).toBeGreaterThanOrEqual(12);
    }
    expect(css).not.toMatch(/text-transform:\s*uppercase/);
  });
});
