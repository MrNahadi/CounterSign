# IconButton

A round button with one icon, and an optional count.

- **Props**: `icon`, `label` (required, read aloud), `badge` (a number), `bare` (no fill until the pointer is over it, for toolbars), `glass` (for use over pictures), plus any `<button>` attribute.
- `label` says what happens: "Search", "Notifications". The badge count is added to it for you. On a computer, wrap it in Tooltip so the name shows.
- Use `glass` only on a picture. On the plain page it has nothing to blur.
