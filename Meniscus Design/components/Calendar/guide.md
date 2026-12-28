# Calendar

A month of days for choosing one date.

- **Props**: `value` or `defaultValue` (`'2026-12-22'`), `month` (`'2026-12'`, the month it opens on), `weekStart` (0 for Sunday, 1 for Monday), `onChange(date)`.
- The chosen day is the only blue circle. Mark nothing else in blue.
- Dates go in and out as `YYYY-MM-DD` text, so time zones cannot shift them.
