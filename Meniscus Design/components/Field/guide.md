# Field

A one-line text field with a label that is always visible.

- **Props**: `label` (required), `error`, `hint`, plus any `<input>` attribute.
- On touch the label sits inside the pill. On a computer it sits above a shorter one, so forms stay compact.
- The label stays visible while someone types. Don't use a placeholder in its place.
- `error` says how to fix the problem: "Enter a full email address". It turns the outline red and is read aloud with the field.
- Focus shows a 2px blue outline and turns the label blue.
