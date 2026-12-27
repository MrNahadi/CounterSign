# Dialog

A panel in the middle of the window for one short task or a decision.

- **Props**: `open`, `onClose`, `title`, `note`, `children`, `actions` (buttons, main one last), `inline` (draws it in place, for examples).
- It holds focus while open, and closes on Escape or a press outside. `onClose` is where you set `open` to false.
- The title says what will happen: "Delete 2 files?". The main button repeats the verb: "Delete".
- On a phone, use Sheet for the same content.
