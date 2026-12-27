# 0048. Meniscus replaces Graphite on every UI, shared through a `meniscus` workspace package

Status: accepted
Decided-by: owner, 27 Dec 2026 (recorded by the agent that did the work)
Supersedes: 0045, and the Graphite parts of 0006. 0006's mechanism stands: Tailwind v4 limited to the design system's tokens, one workspace package, and an AG Studio theme that reads the same CSS variables.
Question: The owner asked for "a complete overhaul of the front end design of this project using this design system", with the Meniscus design system attached. What replaces what, and what happens where Meniscus doesn't cover something we need?
Decision:
- **Every screen of the console and the storefront follows Meniscus.** `Meniscus Design/` is the owner's kit, unchanged. `Meniscus Design/DESIGN.md` is the authority.
- **`packages/meniscus` replaces `packages/graphite`.**
  - `css/tokens.css`, `css/meniscus.css` and the two Inter files are byte-identical copies of the kit's. A test fails if any differs.
  - `css/theme.css` is ours, and the only file of ours that may hold a raw colour. It adds the few tokens the kit lacks (an orange and a red tint for tags, the QR code's paper and ink, a code font) and the dark set.
  - `css/app.css` is ours: the console's and the shop's own parts, built from tokens.
  - `tailwind.css` resets Tailwind's namespaces and registers every token. Its breakpoints are in rem, as Tailwind's own are: Tailwind sorts media queries by value, and px and rem don't compare.
- **Dark stays.** Meniscus is one light theme, and its `--night-*` tokens are for dark glass on a light page, not a dark mode. Brief §11 needs dark, so `theme.css` gives each surface, ink, tint and shadow token a dark value under the same name. A test holds text to 4.5:1 on every surface in both themes.
- **Sizes go by the pointer.** 34px controls and 42px table rows under a mouse, 44px and 54px under a finger. Approve, Deny and Sign in are 44px everywhere, and so is the customer chat.
- **Approve and Deny come after the evidence.** They aren't pinned to the bottom of a phone, because a pinned button can be pressed before the reasons and contradictions have been read.
- **The shell** is a white 232px sidebar card from 900px, a 64px strip of icons from 640px, and a glass tab bar with a More sheet under that. The page scrolls as a document, unlike the kit's `AppShell`, so a phone's address bar folds away and find-in-page works.
- **Fonts are self-hosted.** No page asks Google Fonts for anything. Meniscus uses Inter for everything, so Newsreader and Geist Mono are gone.
Consequences:
- `packages/meniscus/test/design-check.test.ts` enforces what the Graphite check did (raw colours, Tailwind's palette, palette steps, emojis, copied files, registered tokens), and adds raw shadows, old Graphite names, undefined kit classes, a full dark set and contrast.
- `tests/ui-shots/checks.ts` measures Meniscus's sizes. The old values were Graphite's: 44px table headers, 56px rows and 24px gaps.
- `specs/brief.md` still names Graphite (§8, §9, §11 and the acceptance list). Only the owner edits it.
- `Graphite Design/` stays in the repository, unused.
