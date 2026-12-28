import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

// The Meniscus design check (ADR 0048). Every UI styles with Meniscus tokens only: no raw colors,
// shadows or durations, no Tailwind default palette, no palette steps, no emojis.

const repo = join(import.meta.dirname, "..", "..", "..");
const meniscus = join(repo, "packages", "meniscus");
const kit = join(repo, "Meniscus Design");
// The kit's own files, compared with the kit below, and our one file of added values.
const KIT_FILES = ["css/tokens.css", "css/meniscus.css"];
const OUR_VALUES = join(meniscus, "css", "theme.css");

const uiRoots = ["apps/console", "apps/storefront", "packages/meniscus"];
const sourceRoots = ["apps", "packages"];
const extensions = /\.(?:ts|tsx|js|jsx|mjs|cjs|css|html)$/;
const skippedDirs = new Set(["node_modules", ".next", "test"]);

function sourceFiles(root: string): string[] {
  const dir = join(repo, root);
  let entries: string[];
  try {
    entries = readdirSync(dir, { recursive: true, encoding: "utf8" });
  } catch {
    return [];
  }
  return entries
    .filter((path) => extensions.test(path))
    .filter((path) => !path.split(sep).some((part) => skippedDirs.has(part)))
    .filter((path) => !/\.test\.[jt]sx?$/.test(path))
    .map((path) => join(dir, path))
    .filter((file) => !KIT_FILES.some((name) => file === join(meniscus, name)));
}

type Rule = { name: string; pattern: RegExp; roots: string[]; exempt?: (file: string) => boolean };

const palette =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const colorUtilities =
  "bg|text|border|border-[trblxy]|ring|ring-offset|outline|fill|stroke|from|via|to|divide|placeholder|accent|caret|decoration|shadow|inset-shadow|drop-shadow";

const rules: Rule[] = [
  {
    name: "raw hex color",
    pattern: /(?<![\w.&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/,
    roots: uiRoots,
    exempt: (file) => file === OUR_VALUES,
  },
  {
    name: "raw color function",
    pattern: /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color-mix)\(/,
    roots: uiRoots,
    exempt: (file) => file === OUR_VALUES,
  },
  {
    name: "raw shadow",
    pattern: /box-shadow:\s*(?:inset\s+)?-?\d+(?:px)?\s+-?[1-9]|\bshadow-\[/,
    roots: uiRoots,
  },
  {
    name: "Tailwind default palette class",
    pattern: new RegExp(
      `\\b(?:${colorUtilities})-(?:(?:${palette})-(?:50|[1-9]00|950)|white|black)\\b`,
    ),
    roots: uiRoots,
  },
  {
    name: "palette step where a semantic token should be used",
    pattern: /var\(--(?:gray|blue|green|orange|tomato|black|white)-a?\d{1,2}\)/,
    roots: uiRoots,
  },
  {
    name: "old Graphite token, class or marker",
    pattern:
      /@countersign\/graphite|data-graphite|--color-(?:primary|secondary|tertiary)-foreground|\b(?:bg-container|shadow-border|text-(?:body|caption|heading|code)-(?:xs|sm|base|lg|\d))\b/,
    roots: uiRoots,
  },
  {
    // DESIGN.md: the night tokens are for one feature area on a light page, not a dark mode.
    name: "night token used as a dark mode",
    pattern: /dark:[\w:-]*night|\.dark[^{]*\{[^}]*--night-/,
    roots: uiRoots,
  },
  {
    name: "emoji",
    pattern: /\p{Emoji_Presentation}|\p{Extended_Pictographic}️/u,
    roots: sourceRoots,
  },
];

describe("Meniscus design check", () => {
  for (const rule of rules) {
    it(`finds no ${rule.name}`, () => {
      const hits: string[] = [];
      for (const file of rule.roots.flatMap(sourceFiles)) {
        if (rule.exempt?.(file)) continue;
        readFileSync(file, "utf8")
          .split("\n")
          .forEach((line, i) => {
            if (rule.pattern.test(line)) {
              hits.push(`${relative(repo, file)}:${i + 1}: ${line.trim()}`);
            }
          });
      }
      expect(hits, `Use Meniscus tokens instead:\n${hits.join("\n")}`).toEqual([]);
    });
  }

  for (const name of [...KIT_FILES, "fonts/Inter-Latin.woff2", "fonts/Inter-LatinExt.woff2"]) {
    it(`keeps ${name} byte-identical to Meniscus Design/${name}`, () => {
      const same = readFileSync(join(meniscus, name)).equals(readFileSync(join(kit, name)));
      expect(same, `Copy Meniscus Design/${name} over the package copy`).toBe(true);
    });
  }

  it("names only kit and app classes the shipped CSS defines", () => {
    const css = [...KIT_FILES, "css/app.css"]
      .map((name) => readFileSync(join(meniscus, name), "utf8"))
      .join("\n");
    const defined = new Set([...css.matchAll(/\.([a-z][\w-]*)/g)].map((match) => match[1]));
    const unknown = uiRoots.flatMap((root) =>
      sourceFiles(root)
        .filter((file) => /\.tsx?$/.test(file))
        .flatMap((file) =>
          [...readFileSync(file, "utf8").matchAll(/(?<![\w@/.-])(?:mn|cs)-[a-z][\w-]*/g)]
            .map((match) => match[0])
            // A name built from a prefix (`mn-button--${variant}`) is checked in controls.test.ts.
            .filter((name) => !name.endsWith("-") && !defined.has(name))
            .map((name) => `${relative(repo, file)}: ${name}`),
        ),
    );
    expect(unknown).toEqual([]);
  });

  const tokensOf = (css: string) =>
    new Set([...css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((match) => match[1] ?? ""));
  const kitTokens = readFileSync(join(meniscus, "css", "tokens.css"), "utf8");
  const theme = readFileSync(OUR_VALUES, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const light = theme.slice(0, theme.indexOf(".dark,"));
  const dark = theme.slice(theme.indexOf(".dark,"));

  it("maps every colour, corner, shadow, spring and font token to a Tailwind utility", () => {
    const tailwind = readFileSync(join(meniscus, "tailwind.css"), "utf8");
    // Used through Tailwind's (--token) shorthand or by the component sheets instead.
    const unmapped = /^--(?:space|dur|desktop|touch|layout)-|^--glass-blur$/;
    const names = [...tokensOf(kitTokens), ...tokensOf(light)].filter(
      (name) => !unmapped.test(name),
    );
    expect(names.length).toBeGreaterThan(80);
    const missing = names.filter((name) => !tailwind.includes(`: var(${name});`));
    expect(missing, "Register these tokens in packages/meniscus/tailwind.css").toEqual([]);
  });

  it("only sets custom properties in theme.css, and never redefines a kit token in light", () => {
    const other = [...theme.matchAll(/^\s*([a-z-]+)\s*:/gm)]
      .map((match) => match[1])
      .filter((name) => !name?.startsWith("--") && name !== "color-scheme");
    expect(other).toEqual([]);
    const known = tokensOf(kitTokens);
    expect([...tokensOf(light)].filter((name) => known.has(name))).toEqual([]);
  });

  it("gives dark a value for every colour, shadow and glass token the UI can show", () => {
    // Fixed in both themes: white on a fill, the night panel, avatars, the knob and the QR code,
    // which has to stay dark on white to scan.
    const fixed =
      /^--(?:on-fill|night-|avatar-|shadow-night|knob|qr-|glass-blur|font-|radius-|space-|dur-|spring-|desktop-|touch-|layout-)/;
    const set = tokensOf(dark);
    const names = [...tokensOf(kitTokens), ...tokensOf(light)].filter((name) => !fixed.test(name));
    expect(names.filter((name) => !set.has(name))).toEqual([]);
    expect([...set].filter((name) => name.startsWith("--night-"))).toEqual([]);
  });

  // WCAG contrast, from the token values themselves (brief §11).
  const hex = (css: string, name: string) =>
    new RegExp(`${name}:\\s*#([0-9a-f]{6})`, "i").exec(css)?.[1];
  const luminance = (value: string) => {
    const [r, g, b] = [0, 2, 4].map((at) => {
      const channel = Number.parseInt(value.slice(at, at + 2), 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
  };
  const PAIRS: [string, string][] = [
    ...["--page", "--surface", "--surface-hover"].flatMap((under): [string, string][] => [
      ["--ink", under],
      ["--ink-muted", under],
      ["--blue-text", under],
      ["--red-text", under],
    ]),
    ...["--well", "--well-soft", "--quiet"].flatMap((under): [string, string][] => [
      ["--ink", under],
      ["--ink-on-well", under],
    ]),
    ["--on-fill", "--blue-button"],
    ["--on-fill", "--blue-button-hover"],
    ["--on-fill", "--red-badge"],
    ["--blue-text", "--blue-tint"],
    ["--green-text", "--green-tint"],
    ["--orange-text", "--orange-tint"],
    ["--red-text", "--red-tint"],
    ["--ink", "--thumb"],
  ];
  for (const mode of ["light", "dark"] as const) {
    it(`keeps text at 4.5:1 or more on every surface in ${mode}`, () => {
      const sheets = mode === "light" ? [kitTokens, light] : [dark, kitTokens, light];
      const value = (name: string) =>
        sheets.map((sheet) => hex(sheet, name)).find((found) => found !== undefined) ?? "";
      const low = PAIRS.map(([text, under]) => {
        const [a, b] = [luminance(value(text)), luminance(value(under))];
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        return { pair: `${text} on ${under}`, ratio: Math.round(ratio * 100) / 100 };
      }).filter(({ ratio }) => !(ratio >= 4.5));
      expect(low).toEqual([]);
    });
  }
});
