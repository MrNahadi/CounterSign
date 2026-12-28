# Kbd

A keyboard shortcut drawn as keys.

- **Props**: `keys`, a string with spaces between keys: `"Mod K"`, `"Mod Shift P"`, `"Esc"`.
- `Mod` shows as Command on a Mac and Ctrl everywhere else.
- To make a shortcut work, call `useShortcut("Mod K", action)` from the same bundle. Never show one that does nothing.
