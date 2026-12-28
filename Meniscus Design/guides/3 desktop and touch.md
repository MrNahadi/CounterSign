# Desktop and touch

Every component comes in two sizes. Nothing has to be switched on: a page starts at touch size, and turns compact when the main pointer is a mouse or trackpad.

| | Desktop | Touch |
| --- | --- | --- |
| Buttons, fields, selects | 34px | 44px |
| Menu and list rows | 32px | 44px |
| Table rows | 42px | 54px |
| Text | 14px | 15px |
| Supporting text | 13px | 14px |
| Card corner and padding | 20 and 18px | 24 and 20px |
| Menu corner | 16px | 24px |

The values are the `desktop-` and `touch-` tokens, and `radius-card`, `radius-card-desktop` and `radius-menu-desktop` for corners. Change a token and every component follows.

To force one size on part of a page, put `data-size="desktop"` or `data-size="touch"` on any element. Put it on `<html>` to force the whole page, for example on a touch screen in a workshop.

## What changes besides size

- Field and select labels move from inside the pill to above it.
- A segmented control shrinks to fit its labels, so it can sit in a toolbar.
- Tab bar labels move beside their icons.
- Things under the pointer turn slightly grey: `surface-hover` on white, `quiet-hover` on grey, `blue-button-hover` on blue. Touch screens never show this.

## Laying out a window

Start with AppShell. It goes by its own width, so it also works in a panel or a split screen.

| Width | What shows |
| --- | --- |
| 1100px and up | Sidebar, content and details panel |
| 900 to 1099px | Sidebar and content |
| 640 to 899px | Sidebar as icons, and content |
| Under 640px | Content, with a tab bar at the bottom |

- The sidebar is a white card with a 10px gap around it. The rest of the window is `page`.
- The toolbar is `bar-fill` glass. Content scrolls under it.
- Tables use the full width. Keep forms and running text to `layout-reading`, 680px.
- Use the extra room to show more at once, such as a list beside its details. Don't stretch phone screens or enlarge the text.

## Phone pattern, desktop pattern

| On a phone | In a window |
| --- | --- |
| TabBar | Sidebar, inside AppShell |
| Sheet | Dialog |
| A page of its own for details | The details panel beside the list |
| Long press | ContextMenu, and always a MenuButton too |
| One main button at the bottom | One primary button at the right of the Toolbar |
| QuickToggles and LevelSlider | SettingRow with Switch or Slider |
| Notice at the top | Notice at the bottom right |

## Mouse and keyboard

- Every icon-only button in a window has a Tooltip, with its shortcut if it has one.
- Everything works from the keyboard. Tab moves between controls, arrow keys move inside a menu or list, and Escape closes whatever is on top.
- Give the few most-used actions a shortcut with `useShortcut`, and offer CommandMenu on `Mod K`.
- Anything shown only on hover or right-click must be reachable another way.

## Glass on a big screen

Keep it to the same few places: the toolbar, a thumb or tab while it moves, and tools floating over a picture, map or drawing. The sidebar and cards stay solid white. Large areas of blur make text harder to read and slow down older computers.
