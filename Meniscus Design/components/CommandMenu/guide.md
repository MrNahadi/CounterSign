# CommandMenu

One box to jump anywhere or run anything by typing.

- **Props**: `open`, `onClose`, `items` (list of `{ label, icon, group, keys, onSelect }`), `placeholder`, `inline`.
- Open it with `useShortcut("Mod K", ...)` and from a button in the toolbar, so it can be found without knowing the shortcut.
- Keep items of one `group` next to each other in the list.
- Name commands as verbs, and places as nouns.
