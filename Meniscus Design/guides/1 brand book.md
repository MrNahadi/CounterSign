Meniscus is a light interface kit: white pills and cards on a pale grey page, one clear blue, and glass that only shows itself while something moves. It fits desktop windows and phones: components are compact under a mouse and roomy under a finger. Building with a coding agent? Give it the DESIGN.md section, which stands on its own.

## The idea

- A control at rest is solid white. While it travels, it turns to clear glass, swells a little past its track, then settles back to white. That is the signature. Don't leave clear glass on screen as decoration.
- Depth comes from a pale page, a faint edge and one soft shadow. Lines and boxes are rarely needed.
- Colour means something is on, chosen or wrong. A screen with nothing switched on should be almost entirely white, grey and black.

## Writing

- Sentence case everywhere, buttons and titles included. No full stops on labels.
- Buttons are verbs: "Save changes", "Publish", "Invite". Settings are nouns: "Glass tint", "Backup".
- Say what is left or what to do next: "Page 15 of 24, about a minute left", "Enter a full email address".
- No emoji and no exclamation marks.

## Colour

- `page` is the background and `surface` is anything raised. A white card on a white page disappears, so never set `page` to white.
- `ink` for main text, `ink-muted` for supporting text on `page` and `surface`, and `ink-on-well` for supporting text on the grey fills.
- There are four blues, and each has one job:

| Token | Use it for |
| --- | --- |
| `blue` | Fills with no text: progress, rings, sliders, ticks, toggles |
| `blue-button` | Fills with white text: the primary button, the chosen day |
| `blue-text` | Blue words: the current page, the active tab, links |
| `blue-tint` | A pale background behind `blue-text` |

- One filled blue action per group.
- `green` means on or done, `orange` means paused or do not disturb, and `red-badge`, `red-text` and `red` mean count, error and muted.
- White on `green` and `orange` is faint (2.2:1). Always name the state in a label too.
- The `avatar-` pairs are for people only, light at the top. Initials on them are `ink`.

## Type

- Inter, supplied in `fonts/`. On Apple devices you can put `-apple-system` first in `--font-sans` to get SF Pro.
- The sizes named here are for touch. On a computer use the matching `desktop-` styles, one step smaller.
- `page-title` once per screen, `card-title` on cards, `control` on anything pressed, `body` for reading, `support` for the second line, `caption` for field labels.
- `figure` is for one headline number. `reading` is the thin number on night widgets and is not used on white.
- Emphasis is weight 600. No italics and no all-capitals.
- Numbers that change or line up use tabular figures (`mn-num`).
- Nothing is smaller than 12px.

## Space and shape

- Controls are 34px tall for a mouse and 44px for touch, and pick the right one by themselves. See Desktop and touch.
- On touch, smaller-looking parts such as the buttons in a stepper still have a 44px press area.
- `radius-full` is for things people press. `radius-card` is for things that hold them.
- For nested corners, take the padding off the outer corner: a 16px menu with 6px padding has 10px rows.
- `desktop-gap` or `touch-gap` between buttons in a row, `desktop-card-padding` or `touch-card-padding` inside cards, `space-28` between unrelated things, `space-60` between columns.

## Shadow

- `shadow-control` on anything pressed, `shadow-card` on anything that holds content. Nothing sits higher than a card.
- Filled controls glow in their own colour: `shadow-button`, `shadow-glow-blue`, `shadow-glow-green`, `shadow-glow-orange`. Grey ones never glow.

## Glass

- Glass goes over a picture or over scrolling content, such as the Toolbar of a window. On the plain page there is nothing behind it to blur.
- At rest: `glass-fill`, `glass-blur` and `shadow-glass`.
- While moving: `glass-moving` and `shadow-clear`, for about 190ms.
- Text on glass is `ink` or `blue-text`. If the picture behind is dark, raise the fill until the text reads.

## Night glass

- `night-` tokens make smoked panels on a near-black ground, for one feature area of a light page. They are not a dark theme.
- Every night surface has the bright rim in `shadow-night`. The island is the exception: pure black, no rim.
- `night-amber` is for time, `night-cyan` for sound, `night-sun` for weather.

## States

- Pointer over: `surface-hover`, `quiet-hover` or `blue-button-hover`. Mouse only.
- Press: shrink to 96% on `spring-control`.
- Focus: a 2px `focus` outline with a 3px gap, on every control.
- Error: a `red-text` outline and a sentence under the field.
- Disabled: 42% opacity.
- Busy: the label becomes a spinner, then a tick. The button does not change width.

## Icons

- Lucide, line style, 2.1 stroke. `Icon` ships the ones the components use.
- 17px in menu rows and desktop buttons, 19px in touch buttons, 21px in touch tabs. Below 17px, thicken the line.
- There is no logo. Set the name in `page-title`.

## Using it

- Components are in `components/bundle.js` as `window.Meniscus` and need React 18 on the page (a copy is in `components/lib/`). Load the tokens as CSS first, then `components/bundle.css`.
- The readable source is `components/src/index.jsx`.
- Licences for Inter, Lucide and React are in `licenses/`.
