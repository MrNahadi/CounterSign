import { CELL_PADDING, MENISCUS_SIZES } from "@countersign/meniscus/sizes";
import { themeQuartz } from "ag-grid-community";

// AG Grid Community themed as Meniscus's Table, for the Risk desk without an AG Studio licence
// (brief §5 cut line). The same tokens as the Studio theme in packages/meniscus/src/ag-theme.ts,
// so the grids follow the page's light or dark theme with no switching of their own. AG Grid
// measures in JavaScript, so a page picks the desktop or the touch theme by its pointer.
const token = (name: string) => `var(--${name})`;

const themeFor = (size: (typeof MENISCUS_SIZES)[keyof typeof MENISCUS_SIZES]) =>
  themeQuartz.withParams({
    fontFamily: token("font-sans"),
    fontSize: size.text,
    textColor: token("ink"),
    foregroundColor: token("ink"),
    subtleTextColor: token("ink-muted"),
    backgroundColor: token("surface"),
    borderColor: token("well"),
    accentColor: token("blue"),
    iconColor: token("ink-muted"),
    rowHoverColor: token("surface-hover"),
    browserColorScheme: "inherit",
    headerBackgroundColor: token("well-soft"),
    headerTextColor: token("ink-on-well"),
    headerFontWeight: 450,
    headerFontSize: size.support,
    headerHeight: size.tableHeader,
    rowHeight: size.tableRow,
    cellHorizontalPadding: CELL_PADDING,
    headerColumnResizeHandleColor: "transparent",
    rowBorder: false,
    headerRowBorder: false,
    footerRowBorder: false,
    wrapperBorder: false,
    wrapperBorderRadius: 0,
  });

export const meniscusGridThemes = {
  desktop: themeFor(MENISCUS_SIZES.desktop),
  touch: themeFor(MENISCUS_SIZES.touch),
};
