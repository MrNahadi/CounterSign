import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { componentRules, declared, heightOf, pixels } from "../../../packages/meniscus/test/css";
import * as controls from "../src/controls";
import { type ButtonShape, type ButtonVariant, button } from "../src/controls";

const VARIANTS: ButtonVariant[] = ["primary", "plain", "quiet", "bare", "danger"];
const SHAPES: (ButtonShape | undefined)[] = [undefined, "icon", "answer", "compact"];
const POINTERS = ["mouse", "touch"] as const;

// Every recipe: each exported string, and every button.
function allRecipes(): { name: string; value: string }[] {
  const out: { name: string; value: string }[] = [];
  for (const [name, value] of Object.entries(controls)) {
    if (typeof value === "string") out.push({ name, value });
  }
  for (const variant of VARIANTS) {
    for (const shape of SHAPES) {
      out.push({ name: `button(${variant}, ${shape ?? "none"})`, value: button(variant, shape) });
    }
  }
  return out;
}

const recipes = allRecipes();

// Splits a class into its variant prefix (`hover:`, `md:`, ...) and its utility, ignoring colons
// inside brackets or parentheses.
function split(cls: string): { prefix: string; utility: string } {
  let depth = 0;
  let cut = -1;
  for (let i = 0; i < cls.length; i++) {
    const ch = cls[i];
    if (ch === "[" || ch === "(") depth++;
    else if (ch === "]" || ch === ")") depth--;
    else if (ch === ":" && depth === 0) cut = i;
  }
  return { prefix: cls.slice(0, cut + 1), utility: cls.slice(cut + 1) };
}

const classes = (value: string) => value.split(/\s+/).filter(Boolean);

const GROUPS: [string, RegExp][] = [
  ["height", /^(?:h|size)-/],
  // Inline padding, by side: `pl-*` and `pr-*` together are one start and one end, not a conflict.
  ["start padding", /^(?:px|pl|p)-/],
  ["end padding", /^(?:px|pr|p)-/],
  ["radius", /^rounded(?:-|$)/],
  ["gap", /^gap-/],
  ["font size", /^text-(?:body|support|title|caption)$/],
];

describe("controls", () => {
  it("covers every exported recipe and all 20 buttons", () => {
    expect(recipes.filter((recipe) => recipe.name.startsWith("button(")).length).toBe(20);
    for (const name of ["LINK", "CARD", "STACK", "FACTS", "TABLE_LIST", "NUMBER", "FIELD_ERROR"]) {
      expect(recipes.map((recipe) => recipe.name)).toContain(name);
    }
  });

  it("names only classes the shipped CSS defines", () => {
    const css = componentRules.map((rule) => rule.selector).join("\n");
    const unknown = recipes.flatMap((recipe) =>
      classes(recipe.value)
        .filter((cls) => /^(?:mn|cs|is)-/.test(cls))
        .filter((cls) => !new RegExp(`\\.${cls}(?![\\w-])`).test(css))
        .map((cls) => `${recipe.name}: ${cls}`),
    );
    expect(unknown).toEqual([]);
  });

  it("sizes buttons by DESIGN.md's table, for a mouse and for a finger", () => {
    const HEIGHT = { mouse: 34, touch: 44 };
    const SIDES = { mouse: { primary: 16, other: 14 }, touch: { primary: 22, other: 18 } };
    for (const variant of VARIANTS) {
      for (const pointer of POINTERS) {
        for (const shape of [undefined, "compact"] as const) {
          const classNames = button(variant, shape);
          expect(heightOf(classNames, pointer), classNames).toBe(HEIGHT[pointer]);
          const sides = /^0 (.+)$/.exec(declared(classNames, "padding") ?? "")?.[1] ?? "";
          expect(pixels(sides, pointer), classNames).toBe(
            SIDES[pointer][variant === "primary" ? "primary" : "other"],
          );
        }
        // An icon button is round: as wide as it's tall.
        const icon = button(variant, "icon");
        expect(heightOf(icon, pointer), icon).toBe(HEIGHT[pointer]);
        expect(declared(icon, "width")).toBe(declared(icon, "height"));
        expect(declared(icon, "border-radius")).toBe("50%");
        // The answer to a held payment is 44px under a mouse too.
        expect(heightOf(button(variant, "answer"), pointer)).toBe(44);
      }
    }
  });

  it("gives a link that looks like a button the same size as the button", () => {
    for (const variant of ["primary", "plain", "quiet", "bare"] as const) {
      for (const pointer of POINTERS) {
        expect(heightOf(button(variant), pointer, "a")).toBe(heightOf(button(variant), pointer));
      }
    }
    expect(heightOf(button("bare", "icon"), "touch", "a")).toBe(44);
  });

  it("keeps every recipe with a height at 28px or more, and at 44px for a finger", () => {
    const measured = recipes.flatMap((recipe) =>
      POINTERS.map((pointer) => ({
        name: `${recipe.name}, ${pointer}`,
        height: heightOf(recipe.value, pointer),
        floor: pointer === "touch" ? 44 : 28,
      })),
    );
    const sized = measured.filter(({ height }) => !Number.isNaN(height));
    expect(sized.length).toBe(40);
    expect(sized.filter(({ height, floor }) => height < floor)).toEqual([]);
  });

  it("never sets one property group twice under the same prefix", () => {
    const conflicts: string[] = [];
    for (const recipe of recipes) {
      const seen = new Map<string, string>();
      for (const cls of classes(recipe.value)) {
        const { prefix, utility } = split(cls);
        for (const [group, pattern] of GROUPS) {
          if (!pattern.test(utility)) continue;
          const key = `${prefix}${group}`;
          const earlier = seen.get(key);
          if (earlier) conflicts.push(`${recipe.name}: ${earlier} and ${cls}`);
          else seen.set(key, cls);
        }
      }
    }
    expect(conflicts).toEqual([]);
  });

  it("sizes table rows from the table height tokens", () => {
    const rule = (selector: string) =>
      componentRules.find((one) => one.selector === selector && /height:/.test(one.body))?.body;
    expect(rule(".mn-table thead th")).toContain("height: var(--mn-th);");
    expect(rule(".mn-table tbody td")).toContain("height: var(--mn-tr);");
    expect([pixels("var(--mn-th)", "mouse"), pixels("var(--mn-tr)", "mouse")]).toEqual([34, 42]);
    expect([pixels("var(--mn-th)", "touch"), pixels("var(--mn-tr)", "touch")]).toEqual([40, 54]);
  });

  it("has no uppercase text, no italics and nothing under 12px", () => {
    for (const recipe of recipes) {
      for (const cls of classes(recipe.value)) {
        expect(["uppercase", "italic"], recipe.name).not.toContain(split(cls).utility);
      }
    }
    for (const rule of componentRules) {
      expect(rule.body, rule.selector).not.toMatch(
        /text-transform:\s*uppercase|font-style:\s*italic/,
      );
      const size = /(?:^|[;\s])font-size:\s*([\d.]+)px/.exec(rule.body)?.[1];
      if (size !== undefined) expect(Number(size), rule.selector).toBeGreaterThanOrEqual(12);
    }
  });

  it("has no imports", () => {
    const source = readFileSync(new URL("../src/controls.ts", import.meta.url), "utf8");
    expect(source).not.toMatch(/\bimport\b/);
  });
});
