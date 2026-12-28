# QuickToggles

A panel of four round on-off buttons for device or workspace settings.

- **Props**: `items` (list of `{ label, icon, tone, on }`), `onToggle(item, next)`, `label`. `tone` is `blue | green | orange`.
- On a computer it suits a small panel opened from a toolbar. In a settings page use SettingRow with Switch.
- Only a button that is on gets colour and a glow. Everything off stays grey.
- Each button's `label` appears on hover and is read aloud, because white icons on green and orange are faint.
