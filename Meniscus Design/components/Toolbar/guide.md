# Toolbar

The glass strip along the top of a window.

- **Props**: `title`, `note`, `start` (before the title), `children` (the middle), `end` (buttons on the right).
- It stays put while content scrolls under it, which is why it is glass.
- Put one `primary` button at the far right. Make the rest `bare` icon buttons with a Tooltip, or a MenuButton.
- Below 520px wide the middle disappears. Move anything essential into `end`.
