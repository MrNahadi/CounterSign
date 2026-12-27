// AG Grid and AG Studio measure in JavaScript, so their sizes are numbers here. Each equals the
// Meniscus token it names (test/sizes.test.ts). `touch` is for a finger, `desktop` for a mouse.
export const MENISCUS_SIZES = {
  desktop: {
    text: 14,
    support: 13,
    title: 16,
    tableRow: 42,
    tableHeader: 34,
    cardPadding: 18,
    cardRadius: 20,
    gap: 10,
  },
  touch: {
    text: 15,
    support: 14,
    title: 18,
    tableRow: 54,
    tableHeader: 40,
    cardPadding: 20,
    cardRadius: 24,
    gap: 14,
  },
} as const;

/** The kit's side padding in a table cell (`.mn-table` in css/meniscus.css). */
export const CELL_PADDING = 12;
