import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CELL_PADDING, MENISCUS_SIZES } from "../src/sizes";
import { declared, heightOf, pixels } from "./css";

// AG Grid and AG Studio measure rows in JavaScript, so their sizes are numbers. Each one must equal
// the Meniscus token it names (ADR 0048), so a token change fails here instead of drifting.

const css = readFileSync(join(import.meta.dirname, "..", "css", "tokens.css"), "utf8");
const root = css.slice(css.indexOf(":root"));

const TOKENS: Record<keyof typeof MENISCUS_SIZES, Record<string, string>> = {
  desktop: {
    text: "--desktop-text",
    support: "--desktop-support",
    title: "--desktop-title",
    tableRow: "--desktop-table-row",
    tableHeader: "--desktop-table-head",
    cardPadding: "--desktop-card-padding",
    cardRadius: "--radius-card-desktop",
    gap: "--desktop-gap",
  },
  touch: {
    text: "--touch-text",
    support: "--touch-support",
    title: "--touch-title",
    tableRow: "--touch-table-row",
    tableHeader: "--touch-table-head",
    cardPadding: "--touch-card-padding",
    cardRadius: "--radius-card",
    gap: "--touch-gap",
  },
};

describe("MENISCUS_SIZES", () => {
  for (const [size, names] of Object.entries(TOKENS)) {
    const values: Record<string, number> = MENISCUS_SIZES[size as keyof typeof MENISCUS_SIZES];

    it(`has a token for every ${size} key`, () => {
      expect(Object.keys(names).sort()).toEqual(Object.keys(values).sort());
    });

    for (const [key, token] of Object.entries(names)) {
      it(`${size}.${key} equals ${token}`, () => {
        const match = new RegExp(`${token}:\\s*(\\d+)px`).exec(root);
        expect(match, `${token} is in the :root block`).not.toBeNull();
        expect(values[key]).toBe(Number(match?.[1]));
      });
    }
  }

  it("CELL_PADDING equals the kit's side padding in a table cell", () => {
    const kit = readFileSync(join(import.meta.dirname, "..", "css", "meniscus.css"), "utf8");
    const cell = /\.mn-table tbody th, \.mn-table tbody td \{[^}]*padding: 0 (\d+)px/.exec(kit);
    expect(CELL_PADDING).toBe(Number(cell?.[1]));
  });
});

// The reader the console's hit-target tests rely on, against sizes DESIGN.md states.
describe("the CSS reader", () => {
  it("follows a variable to its token for each pointer", () => {
    expect(pixels("var(--mn-h)", "mouse")).toBe(34);
    expect(pixels("var(--mn-h)", "touch")).toBe(44);
    expect(pixels("var(--mn-tr)", "mouse")).toBe(42);
    expect(pixels("var(--not-a-token)", "mouse")).toBeNaN();
  });

  it("lets the stronger and the later rule win, and knows nothing about an unknown class", () => {
    expect(heightOf("mn-button mn-button--plain", "mouse")).toBe(34);
    expect(heightOf("mn-button mn-button--plain mn-button--answer", "mouse")).toBe(44);
    expect(declared("mn-button mn-button--primary", "background")).toBe("var(--blue-button)");
    expect(heightOf("not-a-class", "touch")).toBeNaN();
  });
});
