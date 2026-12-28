# Menu

A white card of actions, with the destructive one last in red.

- **Props**: `items` (list of `{ label, icon, hint, danger, disabled, onSelect }`, or the string `'divider'`), `label` (names the group for screen readers).
- This is the panel by itself. To open it from a button use MenuButton, and for right-click use ContextMenu. Both handle placing, Escape and outside presses.
- Arrow keys, Home, End and first letters move between rows.
- Put a divider before anything that deletes, and set `danger` on it.
- `hint` holds a keyboard shortcut. Show one only if it works.
