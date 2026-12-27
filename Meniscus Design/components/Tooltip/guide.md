# Tooltip

The name of an icon button, shown after a short pause on it.

- **Props**: `label`, `keys` (a shortcut such as `"Mod K"`), `side` `bottom | top`, `defaultOpen`, `children` (one control).
- Use it on every icon-only button in a window. The button still needs its own `label`.
- It shows for a mouse after 450ms and for the keyboard at once. Touch screens never see it, so put nothing essential in it.
