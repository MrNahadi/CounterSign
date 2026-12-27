# AppShell

A whole app window: sidebar, toolbar, content and an optional details panel.

- **Props**: `brand`, `items`, `value` or `defaultValue`, `onChange(value)` (as in Sidebar), `toolbar` (a Toolbar), `inspector`, `inspectorLabel`, `footer`, `height` (default the full window), `children`.
- It changes shape by its own width. From 1100px it shows everything. Below 1100 the details panel goes, below 900 the sidebar becomes icons, and below 640 it becomes a TabBar at the bottom.
- When the details panel is hidden, offer the same details in a Dialog or on their own page.
- The first five `items` become the tabs on a phone, so put the main places first.
- Tables use the full width. Keep forms and text to `layout-reading`.
