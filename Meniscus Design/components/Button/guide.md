# Button

A pill-shaped action; `primary` is the one blue action in a group.

- **Props**: `variant` `plain | primary | quiet | bare` (default `plain`), `icon`, `iconEnd` (icon names), `state` `idle | busy | done`, `children` (the label), plus any `<button>` attribute.
- Use one `primary` per group. `plain` is white and does most of the work. `quiet` is grey, for Cancel. `bare` has no fill until the pointer is over it, for toolbars and dense rows.
- `busy` swaps the label for a spinner and `done` for a tick. The button keeps its width, so nothing around it moves.
- Labels are verbs in sentence case: "Save changes", "Publish".
- Don't use `blue-bright` as the fill. White text on it is too faint to read.
