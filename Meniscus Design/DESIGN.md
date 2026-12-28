# DESIGN.md: Meniscus

Rules for building desktop and mobile interfaces in the Meniscus style. Follow them when you write or change UI in this project. Where this file and a component library disagree, this file wins.

**In one line:** white pills and cards on a pale grey page, one clear blue, and glass that shows only while something moves.

## Must follow

1. The page is `--page`, never white. Cards and controls are `--surface`, always with a shadow token.
2. A control at rest is solid white. It turns to clear glass only while it travels.
3. One filled blue action per group. Colour otherwise means on, chosen or wrong.
4. White text goes on `--blue-button`, never on `--blue` or `--blue-bright`.
5. Design for a desktop window at 1280px first, then for a phone at 390px. Controls are 34px tall under a mouse and 44px under a finger.
6. Every pressable thing has a visible focus outline, works by keyboard and has a name for screen readers. On touch its press area is at least 44px.
7. Things people press are full pills. Things that hold them have 20px corners on desktop and 24px on touch.
8. Movement uses one of the three springs with its own duration. Colour and opacity use plain `ease`.
9. Honour `prefers-reduced-motion`: jump to the end state.
10. Icons are Lucide, line style. No emoji.
11. Light theme only, unless the person asks for dark.

## Tokens

Paste this once, before any other CSS. Never write a raw hex value, shadow or duration in a component.

```css
:root {
  /* Type */
  --font-sans: Inter, -apple-system, "Segoe UI", system-ui, sans-serif;
  /* Colour */
  --page: #f8f8f8;
  --surface: #ffffff;
  --surface-hover: #f4f4f6;
  --well: #ececee;
  --well-soft: #f1f1f3;
  --quiet: #e9e9eb;
  --quiet-hover: #dcdce0;
  --switch-off: #bfbfc3;
  --ink: #1c1c1e;
  --ink-muted: #6c6c70;
  --ink-on-well: #5f5f64;
  --blue: #0088ff;
  --blue-button: #0a72e8;
  --blue-button-hover: #0863cc;
  --blue-bright: #1f95ff;
  --blue-text: #0a63cc;
  --blue-tint: #e5f1ff;
  --green: #34c759;
  --green-text: #1c7238;
  --green-tint: #eaf9ee;
  --orange: #ff950a;
  --red: #ff3e4b;
  --red-badge: #db1f38;
  --red-text: #c4162a;
  --on-fill: #ffffff;
  --focus: #0088ff;
  --hairline: rgba(0, 0, 0, 0.08);
  --bar-fill: rgba(248, 248, 248, 0.78);
  --night-top: #1e1e20;
  --night-ground: #111111;
  --night-panel-top: #454447;
  --night-panel: #38383a;
  --night-rim: #d2d1d4;
  --night-island: #000000;
  --night-ink: #ffffff;
  --night-muted: #b8b8bd;
  --night-track: #333336;
  --night-cyan: #6cc8e9;
  --night-amber: #eba82f;
  --night-sun: #fad704;
  --avatar-coral-top: #fc8c72;
  --avatar-coral-end: #e76b7a;
  --avatar-blue-top: #65b1fa;
  --avatar-blue-end: #4c8efb;
  --avatar-violet-top: #a387ff;
  --avatar-violet-end: #7b63e9;
  --avatar-teal-top: #63d1aa;
  --avatar-teal-end: #2db690;
  --avatar-amber-top: #f7bf53;
  --avatar-amber-end: #f3a13a;
  --avatar-pink-top: #fa89ce;
  --avatar-pink-end: #d55ec5;
  /* Space */
  --space-4: 4px;
  --space-7: 7px;
  --space-10: 10px;
  --space-14: 14px;
  --space-20: 20px;
  --space-28: 28px;
  --space-60: 60px;
  /* Corners */
  --radius-tile: 12px;
  --radius-cell: 16px;
  --radius-menu-desktop: 16px;
  --radius-card-desktop: 20px;
  --radius-card: 24px;
  --radius-picture: 28px;
  --radius-widget: 32px;
  --radius-hero: 38px;
  --radius-full: 9999px;
  /* Shadow */
  --shadow-control: 0 0 0 1px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.05), 0 6px 16px rgba(0, 0, 0, 0.07);
  --shadow-card: 0 0 0 1px rgba(0, 0, 0, 0.06), 0 2px 4px rgba(0, 0, 0, 0.04), 0 10px 28px rgba(0, 0, 0, 0.07);
  --shadow-thumb: 0 0 0 1px rgba(0, 0, 0, 0.04), 0 3px 10px rgba(0, 0, 0, 0.1);
  --shadow-button: inset 0 0 0 1px rgba(255, 255, 255, 0.2), inset 0 1.5px 1px rgba(255, 255, 255, 0.34), 0 7px 20px rgba(0, 120, 255, 0.34);
  --shadow-glow-blue: 0 5px 14px rgba(0, 136, 255, 0.34);
  --shadow-glow-green: 0 5px 14px rgba(52, 199, 89, 0.34);
  --shadow-glow-orange: 0 5px 14px rgba(255, 149, 10, 0.34);
  --shadow-glass: inset 0 0 0 1px rgba(255, 255, 255, 0.65), inset 0 1.5px 1px #ffffff, 0 6px 18px rgba(0, 0, 0, 0.14);
  --shadow-clear: inset 0 0 0 1px rgba(255, 255, 255, 0.8), 0 0 0 1px rgba(0, 0, 0, 0.22), 0 4px 12px rgba(0, 0, 0, 0.16);
  --shadow-night: inset 0 0 0 1px rgba(210, 209, 212, 0.36), inset 0 1.5px 1px rgba(255, 255, 255, 0.42), inset 0 0 16px rgba(255, 255, 255, 0.07);
  /* Glass */
  --glass-fill: rgba(255, 255, 255, 0.66);
  --glass-moving: rgba(255, 255, 255, 0.62);
  --glass-blur: blur(12px) saturate(1.7);
  /* Time */
  --dur-control: 414ms;
  --dur-island: 492ms;
  --dur-panel: 498ms;
  --dur-tint: 180ms;
  /* Springs */
  --spring-control: linear(0,0.048,0.158,0.297,0.438,0.57,0.684,0.778,0.853,0.909,0.949,0.977,0.996,1.007,1.013,1.015,1.015,1.014,1.012,1.01,1.007,1.006,1);
  --spring-island: linear(0,0.047,0.158,0.298,0.444,0.579,0.697,0.795,0.871,0.928,0.969,0.996,1.013,1.022,1.025,1.025,1.023,1.019,1.016,1.012,1.009,1.006,1);
  --spring-panel: linear(0,0.042,0.139,0.261,0.389,0.51,0.617,0.709,0.784,0.845,0.892,0.927,0.953,0.972,0.985,0.994,0.999,1.003,1.004,1.005,1.005,1.005,1);
  /* Desktop sizes */
  --desktop-control: 34px;
  --desktop-row: 32px;
  --desktop-nav-row: 34px;
  --desktop-table-head: 34px;
  --desktop-table-row: 42px;
  --desktop-text: 14px;
  --desktop-support: 13px;
  --desktop-title: 16px;
  --desktop-icon: 17px;
  --desktop-card-padding: 18px;
  --desktop-gap: 10px;
  /* Touch sizes */
  --touch-control: 44px;
  --touch-row: 44px;
  --touch-nav-row: 44px;
  --touch-table-head: 40px;
  --touch-table-row: 54px;
  --touch-text: 15px;
  --touch-support: 14px;
  --touch-title: 18px;
  --touch-icon: 19px;
  --touch-card-padding: 20px;
  --touch-gap: 14px;
  /* Windows */
  --layout-sidebar: 232px;
  --layout-rail: 64px;
  --layout-inspector: 300px;
  --layout-toolbar: 56px;
  --layout-content: 1200px;
  --layout-reading: 680px;
  --layout-dialog: 440px;
  --layout-command: 560px;
}
```

Then choose the size once, and use only the `--ui-` names in components:

```css
:root, [data-size="touch"] {
  --ui-control: var(--touch-control); --ui-row: var(--touch-row); --ui-table-row: var(--touch-table-row);
  --ui-text: var(--touch-text); --ui-support: var(--touch-support); --ui-title: var(--touch-title); --ui-icon: var(--touch-icon);
  --ui-card-padding: var(--touch-card-padding); --ui-card-corner: var(--radius-card); --ui-menu-corner: var(--radius-card); --ui-gap: var(--touch-gap);
}
@media (hover: hover) and (pointer: fine) {
  :root:not([data-size]) {
    --ui-control: var(--desktop-control); --ui-row: var(--desktop-row); --ui-table-row: var(--desktop-table-row);
    --ui-text: var(--desktop-text); --ui-support: var(--desktop-support); --ui-title: var(--desktop-title); --ui-icon: var(--desktop-icon);
    --ui-card-padding: var(--desktop-card-padding); --ui-card-corner: var(--radius-card-desktop); --ui-menu-corner: var(--radius-menu-desktop); --ui-gap: var(--desktop-gap);
  }
}
```

Go by the pointer, not the screen width: a small window on a computer still has a mouse. Use width only to rearrange the layout.

Inter: `https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300..700&display=swap`

## Type

| Style | Size and line | Weight | Tracking | Use it for |
| --- | --- | --- | --- | --- |
| figure | 48 / 52 | 700 | -0.035em | One headline number, such as a total. |
| reading | 44 / 50 | 300 | -0.02em | The large thin number on a night widget. Night tokens only. |
| page-title | 34 / 40 | 650 | -0.03em | Top of a page. One per screen. |
| card-title | 18 / 24 | 600 | -0.01em | Title of a card, sheet or calendar. |
| value | 16 / 22 | 500 | 0 | What someone typed or chose: field values, stepper counts, page numbers. |
| control | 15 / 21 | 550 | 0 | Labels on buttons, segments, menu rows. Use 600 when white on blue-button. |
| body | 15 / 21 | 400 | 0 | Running text. |
| support | 14 / 20 | 400 | 0 | The second line under a title, in ink-muted. |
| caption | 12 / 16 | 400 | 0 | Field labels, weekday names, tab labels (600). The smallest size allowed. |
| desktop-page-title | 24 / 30 | 650 | -0.02em | Top of a page on a computer. In a window with a toolbar, the toolbar title does this job. |
| desktop-card-title | 16 / 22 | 600 | -0.01em | Titles of cards, dialogs and toolbars on a computer. |
| desktop-control | 14 / 20 | 550 | 0 | Buttons, menu rows and segments on a computer. |
| desktop-body | 14 / 20 | 400 | 0 | Running text and table cells on a computer. |
| desktop-support | 13 / 18 | 400 | 0 | Second lines, table headers and field labels on a computer. |

Emphasis is weight 600. No italics, no all-capitals, nothing under 12px. Numbers that change or line up use `font-variant-numeric: tabular-nums`.

## Which text colour goes where

| Behind the text | Main text | Supporting text |
| --- | --- | --- |
| `--page`, `--surface` | `--ink` | `--ink-muted` |
| `--well`, `--well-soft`, `--quiet` | `--ink` | `--ink-on-well` |
| `--blue-button`, `--red-badge` | `--on-fill` | none |
| `--blue-tint` | `--blue-text` | `--blue-text` |
| `--green-tint` | `--green-text` | `--green-text` |
| `--night-panel`, `--night-ground`, `--night-island` | `--night-ink` | `--night-muted` |

White icons are allowed on `--blue`, `--green`, `--orange` and `--red`. They are faint on green and orange, so also name the state in a label.

## Component specs

Sizes are in pixels, desktop first, then touch.

| Component | Desktop | Touch | Corner | Fill | Shadow |
| --- | --- | --- | --- | --- | --- |
| Button, plain | 34 tall, 14 side padding | 44, 18 | full | `--surface` | `--shadow-control` |
| Button, primary (weight 600) | 34, 16 | 44, 22 | full | `--blue-button` | `--shadow-button` |
| Button, quiet | 34, 14 | 44, 18 | full | `--quiet` | none |
| Button, bare (toolbars) | 34, 14 | 44, 18 | full | none until hover | none |
| Round icon button | 34, icon 17 | 44, icon 19 | full | `--surface` | `--shadow-control` |
| Badge | 19 tall, 12 text | same | full | `--red-badge` | none |
| Chip | 28, 11 side padding | 38, 15 | full | `--surface` | `--shadow-control` |
| Switch | track 46 by 22, thumb 27 by 18 | 62 by 28, 37 by 24 | full | `--green` or `--switch-off` | thumb only |
| Stepper | 34, buttons 26 round | 44, buttons 34 | full | `--surface`, buttons `--well` | `--shadow-control` |
| Slider | track 4, thumb 28 by 18 | track 6, thumb 40 by 26 | full | `--blue` on `--well` | thumb only |
| Checkbox | 18 round | 24 round | full | `--blue` when ticked | none |
| Segmented control | 34, as wide as its labels | 48, full width | full | `--quiet`, thumb `--surface` | `--shadow-thumb` |
| Text field, select | 34, label above | 56, label inside | full, 28 on touch | `--surface` | `--shadow-control` |
| Search field | 34 | 44 | full | `--quiet` | none |
| Code digit | 40 by 46 | 48 by 56 | 13, then 16 | `--surface` | `--shadow-control` |
| Page tile | 28 in a 34 cell | 38 in a 44 cell | 9, then 12 | `--surface` | `--shadow-control` |
| Tab bar | 46, label beside icon | 64, label under icon | full | `--glass-fill` | `--shadow-glass` |
| Menu, dropdown list | rows 32, 6 inset | rows 44, 7 inset | 16, then 24 | `--surface`, hover `--well-soft` | `--shadow-card` |
| Sidebar | rows 34, 8 inset | rows 44, 8 inset | 20, then 24 | `--surface`, current `--blue-tint` | `--shadow-card` |
| Card | 18 padding | 20 padding | 20, then 24 | `--surface` | `--shadow-card` |
| Dialog | 440 wide, 22 padding | use a bottom sheet | 24 | `--surface` | `--shadow-card` |
| Table | header 34, rows 42 | header 40, rows 54 | 20, then 24 | `--surface`, header `--well-soft` | `--shadow-card` |
| Status tag | 22 tall | 26 tall | full | a tint | none |
| Tooltip | 13 text, 6 by 12 padding | not shown | 12 | `--surface` | `--shadow-card` |
| Night widget | 176 by 184 or larger, 20 padding | same | 32 | `--night-panel-top` to `--night-panel` | `--shadow-night` |
| Island | closed 252 by 44, open 400 by 200 | same | 22, open 46 | `--night-island` | none |

For nested corners, take the padding off the outer corner.

## Desktop layout

| Window width | What shows |
| --- | --- |
| 1100 and up | Sidebar 232, content, details panel 300 |
| 900 to 1099 | Sidebar and content |
| 640 to 899 | Sidebar as a 64 strip of icons, and content |
| Under 640 | Content, with a tab bar 14 from the bottom and sides |

- The sidebar is a white card with a 10px gap around it. The content area is plain `--page`.
- The toolbar is 56 tall, sticks to the top, and is glass: `--bar-fill` with `--glass-blur`. Title on the left, view switch in the middle, actions on the right with the one primary button last.
- Tables use the full width. Forms and running text stop at `--layout-reading`.
- Show more at once on a big screen, such as a list beside its details. Don't stretch a phone layout.

Swap patterns, not only sizes:

| On a phone | In a window |
| --- | --- |
| Tab bar | Sidebar |
| Bottom sheet | Dialog in the middle |
| Separate details page | Details panel beside the list |
| Long press | Right-click menu, plus a visible menu button |
| Large round toggles | Rows with a name on the left and a switch on the right |

Mouse and keyboard:

- Hover: `--surface-hover` on white, `--quiet-hover` on grey, `--blue-button-hover` on blue. Wrap hover styles in `@media (hover: hover)`.
- Every icon-only button has a tooltip after 450ms, with its shortcut if it has one.
- Tab moves between controls, arrow keys move inside menus and lists, and Escape closes whatever is on top and returns focus.
- Offer a command menu on Ctrl K, or Command K on a Mac.
- Nothing is reachable only by hover or right-click.

## The glass moment

This is what makes the style recognisable. Use it on switch thumbs, slider thumbs and tab pills.

```css
.thumb {
  background: var(--surface);
  transition: transform var(--dur-control) var(--spring-control), background 160ms ease;
}
.thumb.is-moving {              /* add on press, remove after 190ms */
  background: var(--glass-moving);
  box-shadow: var(--shadow-clear);
  transform: translateX(var(--x)) scale(1.14, 1.34);
}
```

Glass at rest belongs only over a picture or scrolling content, such as a toolbar or tools floating on a map:

```css
.glass {
  background: var(--glass-fill);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
  box-shadow: var(--shadow-glass);
}
```

CSS blurs what is behind the glass but cannot bend it at the edges. That needs WebGL, or SwiftUI on Apple devices.

## Motion

| Use it for | CSS | SwiftUI | Motion for React |
| --- | --- | --- | --- |
| Switches, tabs, presses | `--spring-control`, `--dur-control` | `response: 0.35, dampingFraction: 0.80` | `stiffness: 322, damping: 28.7` |
| Shapes that change size | `--spring-island`, `--dur-island` | `response: 0.42, dampingFraction: 0.76` | `stiffness: 224, damping: 22.7` |
| Fields, sheets, carousels | `--spring-panel`, `--dur-panel` | `response: 0.45, dampingFraction: 0.86` | `stiffness: 195, damping: 24` |

When a shape changes size, fade the old content out in 80ms, spring the shape, then fade the new content in after 120ms.

## States

| State | What changes |
| --- | --- |
| Pointer over | One of the hover fills, mouse only |
| Press | Shrinks to 96% on `--spring-control` |
| Focus | `outline: 2px solid var(--focus); outline-offset: 3px` |
| Error | `0 0 0 1.5px var(--red-text)`, with a sentence under it saying how to fix it |
| Disabled | 42% opacity, no press effect |
| Busy, then done | Label becomes a spinner, then a tick, with no change in width |

## Writing

- Sentence case. No full stops on labels, no exclamation marks.
- Buttons are verbs: "Save changes". Settings are nouns: "Backup".
- Errors say what to do: "Enter a full email address".
- Progress says what is left: "Page 15 of 24, about a minute left".

## Don't

- Put a card inside a card.
- Leave clear glass on screen as decoration, or put a glass panel on the plain page.
- Use a gradient, apart from avatars and night panels.
- Add borders where a shadow token already draws the edge.
- Use the `--night-` tokens as a dark mode. They are for one feature area on a light page.
- Use touch sizes in a desktop window, or desktop sizes on a phone.
- Shrink text below the desktop sizes to fit more in. Cut content first.

## Before you finish

- [ ] The page is `--page` and no raw hex values, shadows or durations are left in components
- [ ] There is at most one filled blue action in each group
- [ ] White text appears only on `--blue-button` and `--red-badge`
- [ ] Every control works by keyboard and shows the focus outline
- [ ] Every icon-only button has an `aria-label`
- [ ] Hover, focus and tooltips work with a mouse and keyboard
- [ ] Press areas are at least 44 by 44 on touch and 24 by 24 with a mouse
- [ ] States are given in words as well as colour
- [ ] With Reduce Motion on, nothing travels or spins
- [ ] It has been checked at 1440, 1280, 760 and 390px wide, and nothing overflows
- [ ] At 390px the sidebar has become a tab bar and dialogs have become sheets
- [ ] Empty, loading, error and long-text versions have been checked
