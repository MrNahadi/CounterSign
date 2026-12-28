# Table

Rows of records in a white card, with a grey pill for the header.

- **Props**: `columns` (list of `{ key, label, align, sortable, sortValue(row), render(row) }`), `rows`, `sortBy`, `sortDir`, `caption`. For selection: `selectable`, `selected` or `defaultSelected` (row ids), `onSelect(ids)`. For opening a row: `onOpen(row)`, `current` (id of the open row).
- Numbers and times use `align: 'end'`.
- Press a sortable header to sort, and again to reverse. The arrow shows the direction.
- Each row needs an `id` if rows can be selected or opened.
- Rows are 42px on a computer and 54px on touch, with no lines between them. The row under the pointer turns grey. On a phone the card scrolls sideways.
- When rows are selected, put what can be done with them in the toolbar, with the count: "2 selected".
