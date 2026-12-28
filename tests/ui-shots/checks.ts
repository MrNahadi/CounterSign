// The density checks the harness runs inside each page with Playwright's `page.evaluate`.
// `densityChecks` is serialized into the browser, so it must stay self-contained: no imports and
// no closures over this module. Named inner functions are fine, because `shoot.ts` gives every
// page the `__name` that tsx's keepNames wraps them in.

export type Finding = { check: string; detail: string };

export type DensityInput = {
  width: number;
  shell: boolean;
  phonePrimary: string[];
  /** A CSS selector: element-level checks look only inside it. `null` checks the whole page. */
  scope: string | null;
  /** Only these checks run. `null` runs them all. */
  checks: string[] | null;
};

/** Every check `--checks` may name. `theme` runs in `shoot.ts`; the rest in `densityChecks`. */
export const CHECK_NAMES = [
  "table-header",
  "table-rows",
  "hit-target",
  "small-text",
  "cards",
  "toolbar",
  "shell",
  "page",
  "overflow",
  "emoji",
  "uppercase",
  "theme",
] as const;

/**
 * The density findings for the page it runs in, measured against DESIGN.md's rules (ADR
 * 0048). Element-level checks look only inside `scope` when it's set; `overflow` and `shell`
 * always look at the whole page.
 */
export function densityChecks(input: DensityInput): Finding[] {
  const findings: Finding[] = [];
  // Sub-pixel layout: a measured 41.99px row is a 42px row.
  const EPSILON = 0.5;
  // Meniscus sizes go by the pointer, not the width (DESIGN.md, Tokens): a phone is a finger.
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const SIZE = mouse
    ? { control: 28, nav: 34, head: 34, headText: 13, row: 42, cellText: 14, card: 18, gap: 10 }
    : { control: 44, nav: 44, head: 40, headText: 14, row: 54, cellText: 14, card: 20, gap: 14 };

  function runs(check: string): boolean {
    return input.checks === null || input.checks.includes(check);
  }

  function fail(check: string, detail: string): void {
    findings.push({ check, detail });
  }

  function px(value: number): string {
    return `${Math.round(value * 10) / 10}px`;
  }

  function label(el: Element): string {
    const tag = el.tagName.toLowerCase();
    const text = (el.getAttribute("aria-label") ?? el.textContent ?? "")
      .replace(/\s+/g, " ")
      .trim();
    if (text !== "") return `${tag} "${text.length > 40 ? `${text.slice(0, 39)}…` : text}"`;
    return el.id === "" ? tag : `${tag}#${el.id}`;
  }

  function visible(el: Element): boolean {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && el.closest(".sr-only") === null;
  }

  function roots(): Element[] {
    if (input.scope === null) return [document.body];
    return Array.from(document.querySelectorAll(input.scope));
  }

  /** Visible elements matching `selector` inside the scope (the root itself included). */
  function find(selector: string): Element[] {
    const found = new Set<Element>();
    for (const root of roots()) {
      if (root.matches(selector)) found.add(root);
      for (const el of Array.from(root.querySelectorAll(selector))) found.add(el);
    }
    return Array.from(found).filter(visible);
  }

  function ownText(el: Element): boolean {
    return Array.from(el.childNodes).some(
      (node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? "").trim() !== "",
    );
  }

  function fontSize(el: Element): number {
    return Number.parseFloat(getComputedStyle(el).fontSize);
  }

  if (runs("table-header")) {
    for (const th of find("thead th")) {
      const style = getComputedStyle(th);
      if (style.display !== "table-cell") continue;
      const height = th.getBoundingClientRect().height;
      const problems: string[] = [];
      if (Math.abs(height - SIZE.head) > 1) {
        problems.push(`${px(height)} tall, not ${SIZE.head}px`);
      }
      if (Math.abs(fontSize(th) - SIZE.headText) > 0.1) {
        problems.push(`${px(fontSize(th))} text, not ${SIZE.headText}px`);
      }
      if (Number(style.fontWeight) !== 450) problems.push(`weight ${style.fontWeight}, not 450`);
      if (style.textTransform !== "none") problems.push(`text-transform ${style.textTransform}`);
      if (problems.length > 0) fail("table-header", `${label(th)}: ${problems.join(", ")}`);
    }
  }

  if (runs("table-rows")) {
    for (const tr of find("tbody tr")) {
      if (getComputedStyle(tr).display !== "table-row") continue;
      const height = tr.getBoundingClientRect().height;
      if (height < SIZE.row - EPSILON) {
        fail("table-rows", `${label(tr)}: ${px(height)} tall, under ${SIZE.row}px`);
      }
      for (const td of Array.from(tr.querySelectorAll(":scope > td")).filter(visible)) {
        const size = fontSize(td);
        if (size < SIZE.cellText - 0.1) {
          fail("table-rows", `${label(td)}: ${px(size)} text, under ${SIZE.cellText}px`);
        }
      }
    }
  }

  if (runs("hit-target")) {
    const primary = new Set(input.phonePrimary);
    const targets = find('button, input:not([type="hidden"]), select, textarea, a').filter((el) => {
      if (el.tagName !== "A") return true;
      const display = getComputedStyle(el).display;
      return /^(?:inline-)?(?:flex|grid)$/.test(display);
    });
    // Meniscus draws some controls inside the thing you press: a field's input sits in its white
    // pill with its label, and a segment in its track.
    const pressed = (el: Element) => el.closest(".mn-field__box, .mn-seg, .mn-search") ?? el;
    for (const el of targets) {
      const height = pressed(el).getBoundingClientRect().height;
      const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
      const floor = el.tagName === "BUTTON" && primary.has(text) ? 44 : SIZE.control;
      if (height < floor - EPSILON) {
        fail("hit-target", `${label(el)}: ${px(height)} tall, under ${floor}px`);
      }
    }
  }

  if (runs("small-text")) {
    for (const el of find("*")) {
      if (!ownText(el)) continue;
      const size = fontSize(el);
      if (size < 12 - 0.1) fail("small-text", `${label(el)}: ${px(size)} text, under 12px`);
    }
  }

  if (runs("cards")) {
    // A list of rows and a product tile hold things you press, so they're inset by the menu's
    // padding and the picture's, not by a card's (DESIGN.md, Component specs).
    const minimums: [string, number][] = [
      ['[data-meniscus="card"]', SIZE.card],
      ['[data-meniscus="rows"]', 6],
      ['[data-meniscus="product"]', 8],
    ];
    for (const [selector, minimum] of minimums) {
      for (const card of find(selector)) {
        const style = getComputedStyle(card);
        const sides: [string, string][] = [
          ["top", style.paddingTop],
          ["right", style.paddingRight],
          ["bottom", style.paddingBottom],
          ["left", style.paddingLeft],
        ];
        const thin = sides.filter(([, value]) => Number.parseFloat(value) < minimum - EPSILON);
        if (thin.length > 0) {
          const list = thin.map(([side, value]) => `${side} ${value}`).join(", ");
          fail("cards", `${label(card)}: padding ${list}, under ${minimum}px`);
        }
      }
    }
    const raised = '[data-meniscus="card"], [data-meniscus="rows"], [data-meniscus="product"]';
    const cards = find(`${raised}, [data-meniscus="table"]`);
    // DESIGN.md, Don't: a card inside a card.
    for (const card of cards) {
      if (card.parentElement?.closest(`${raised}, [data-meniscus="table"]`)) {
        fail("cards", `${label(card)}: a card inside a card`);
      }
    }
    // Cards in a stack or grid sit a --ui-gap apart, at least.
    const groups = new Map<Element, Element[]>();
    for (const card of cards) {
      const parent = card.parentElement;
      if (parent === null) continue;
      // A grid item wrapping a lone card (the storefront's `li`) groups by the grid instead.
      const key =
        parent.children.length === 1 && parent.parentElement ? parent.parentElement : parent;
      const group = groups.get(key) ?? [];
      group.push(card);
      groups.set(key, group);
    }
    for (const group of groups.values()) {
      for (let i = 0; i < group.length; i++) {
        for (let j = i + 1; j < group.length; j++) {
          const a = group[i].getBoundingClientRect();
          const b = group[j].getBoundingClientRect();
          const gap = Math.max(
            b.left - a.right,
            a.left - b.right,
            b.top - a.bottom,
            a.top - b.bottom,
          );
          if (gap < SIZE.gap - EPSILON) {
            fail(
              "cards",
              `${label(group[i])} and ${label(group[j])}: ${px(gap)} apart, under ${SIZE.gap}px`,
            );
          }
        }
      }
    }
  }

  if (runs("toolbar") && input.width >= 768) {
    for (const bar of find('[data-meniscus="toolbar"]')) {
      const tops = Array.from(bar.children)
        .filter(visible)
        .map((child) => child.getBoundingClientRect().top);
      if (tops.length < 2) continue;
      const spread = Math.max(...tops) - Math.min(...tops);
      if (spread > 4)
        fail("toolbar", `${label(bar)}: wraps, its children's tops ${px(spread)} apart`);
    }
  }

  // DESIGN.md, Desktop layout: a 232px sidebar card, or a 64px strip of icons under 900px, with a
  // 10px gap around it; the page beside it; and under 640px a tab bar 14px from the bottom and sides.
  if (runs("shell") && input.shell) {
    const view = document.documentElement.clientWidth;
    const main = document.querySelector("main");
    const aside = Array.from(document.querySelectorAll("aside")).find((el) =>
      el.querySelector('nav[aria-label="Console"]'),
    );
    const tabs = document.querySelector('nav[aria-label="Console tabs"]');
    const near = (what: string, value: number, want: number) => {
      if (Math.abs(value - want) > EPSILON) {
        fail("shell", `${what} is ${px(value)}, not ${px(want)}`);
      }
    };
    if (main === null || aside === undefined || tabs === null) {
      fail("shell", "no main, sidebar or tab bar element");
    } else {
      const page = main.getBoundingClientRect();
      near("main's gap on the right", view - page.right, 0);
      if (input.width >= 640) {
        const side = aside.getBoundingClientRect();
        near("the sidebar's width", side.width, input.width >= 900 ? 232 : 64);
        near("the sidebar's gap on the left", side.left, 10);
        near("the sidebar's gap at the top", side.top, 10);
        near("the sidebar's gap at the bottom", window.innerHeight - side.bottom, 10);
        near("main's left edge", page.left, side.right);
        for (const link of Array.from(aside.querySelectorAll("nav a"))) {
          near(`nav ${label(link)}'s height`, link.getBoundingClientRect().height, SIZE.nav);
        }
        if (visible(tabs)) fail("shell", "the tab bar shows beside the sidebar");
      } else {
        if (visible(aside)) fail("shell", "the sidebar shows on a phone");
        const bar = tabs.getBoundingClientRect();
        near("main's left edge", page.left, 0);
        near("the tab bar's gap on the left", bar.left, 14);
        near("the tab bar's gap on the right", view - bar.right, 14);
        near("the tab bar's gap at the bottom", window.innerHeight - bar.bottom, 14);
        // The kit draws it 60px tall when it's 430px wide or less, and 64px above that.
        near("the tab bar's height", bar.height, bar.width <= 430 ? 60 : 64);
      }
    }
  }

  // DESIGN.md, Desktop layout: a 56px glass toolbar over a page with 20px sides, 16px on a phone,
  // and content that stops at 1200px.
  if (runs("page")) {
    const side = input.width >= 640 ? 20 : 16;
    for (const el of find('[data-meniscus="page"]')) {
      const style = getComputedStyle(el);
      const left = Number.parseFloat(style.paddingLeft);
      const right = Number.parseFloat(style.paddingRight);
      const content = el.clientWidth - left - right;
      if (left < side - EPSILON || Math.abs(left - right) > EPSILON) {
        fail("page", `sides ${px(left)} and ${px(right)}, not an even ${side}px or more`);
      }
      if (content > 1200 + EPSILON) fail("page", `content is ${px(content)} wide, over 1200px`);
    }
    for (const bar of find('[data-meniscus="bar"]')) {
      const height = bar.getBoundingClientRect().height;
      if (height < 56 - EPSILON) fail("page", `the toolbar is ${px(height)} tall, under 56px`);
      if (getComputedStyle(bar).position !== "sticky") fail("page", "the toolbar isn't sticky");
    }
    const solid = getComputedStyle(document.body).backgroundColor;
    if (/^rgb\(255, 255, 255\)$/.test(solid)) fail("page", "the page is white, not --page");
  }

  if (runs("overflow")) {
    // The layout viewport, not `innerWidth`: on a mobile viewport Chromium zooms out to fit
    // overflowing content, which grows `innerWidth` to the page's width and hides the overflow.
    const view = document.documentElement.clientWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    if (scrollWidth > view) {
      fail("overflow", `the page is ${scrollWidth}px wide in a ${view}px viewport`);
    }
  }

  if (runs("emoji")) {
    const pictographic = /\p{Extended_Pictographic}/gu;
    for (const root of roots()) {
      const text = root instanceof HTMLElement ? root.innerText : (root.textContent ?? "");
      const hits = text.match(pictographic);
      if (hits !== null) {
        const count =
          hits.length === 1 ? "1 pictographic character" : `${hits.length} pictographic characters`;
        fail("emoji", `${count}: ${hits.join(" ")}`);
      }
    }
  }

  if (runs("uppercase")) {
    for (const el of find("*")) {
      if (!ownText(el)) continue;
      if (getComputedStyle(el).textTransform === "uppercase") {
        fail("uppercase", `${label(el)}: text-transform uppercase`);
      }
    }
  }

  return findings;
}
