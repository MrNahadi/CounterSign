import { studioTheme } from "ag-studio";
import { CELL_PADDING, MENISCUS_SIZES } from "./sizes";

// AG Studio themed with Meniscus (ADR 0048). Every value reads a Meniscus CSS variable, so Studio
// follows the page's light or dark theme with no switching of its own. It's a desktop report, so it
// takes the desktop sizes.
const token = (name: string) => `var(--${name})`;
const line = (name: string) => ({ width: 1, color: token(name) });

const SIZES = MENISCUS_SIZES.desktop;

// Chart series are the kit's own fills: blue first, then the colours that already mean on, caution
// and stopped, then the idle grey.
const series = ["blue", "green", "orange", "red", "switch-off"];
const palette = Object.fromEntries(
  series.flatMap((name, i) => [
    [`chartPaletteFills${i + 1}Color`, token(name)],
    [`chartPaletteStrokes${i + 1}Color`, token(name)],
  ]),
);

export const meniscusStudioTheme = studioTheme.withParams({
  fontFamily: token("font-sans"),
  fontSize: SIZES.text,
  textColor: token("ink"),
  foregroundColor: token("ink"),
  subtleTextColor: token("ink-muted"),
  backgroundColor: token("surface"),
  borderColor: token("hairline"),
  accentColor: token("blue"),
  iconColor: token("ink-muted"),
  rowHoverColor: token("surface-hover"),
  browserColorScheme: "inherit",

  // The canvas is the page itself; widgets are Meniscus cards on it.
  studioWrapperBorder: false,
  studioWrapperBorderRadius: 0,
  studioWrapperSpacing: 0,
  studioWrapperBackgroundColor: token("page"),
  studioCanvasBorder: false,
  studioCanvasBorderRadius: 0,
  studioCanvasShadow: false,
  studioCanvasBackgroundColor: token("page"),
  studioCanvasPadding: SIZES.cardPadding,
  studioCanvasFontFamily: token("font-sans"),

  studioWidgetBackgroundColor: token("surface"),
  studioWidgetBorder: line("hairline"),
  studioWidgetBorderRadius: SIZES.cardRadius,
  studioWidgetPadding: SIZES.cardPadding,
  studioWidgetTitleFontFamily: token("font-sans"),
  studioWidgetTitleFontSize: SIZES.title,
  studioWidgetTitleFontWeight: 600,
  studioWidgetTitleTextColor: token("ink"),
  studioWidgetSubtitleFontFamily: token("font-sans"),
  studioWidgetSubtitleFontSize: SIZES.support,
  studioWidgetSubtitleTextColor: token("ink-muted"),
  studioWidgetCaptionFontFamily: token("font-sans"),
  studioWidgetCaptionFontSize: SIZES.support,
  studioWidgetCaptionTextColor: token("ink-muted"),
  studioWidgetResizeBorderColor: token("focus"),

  studioPanelContainerBackgroundColor: token("surface"),
  studioPanelContainerBorder: line("hairline"),
  studioPanelDividerColor: token("hairline"),
  studioPanelDividerActiveColor: token("focus"),
  studioPanelSectionBorderColor: token("well"),
  studioPanelHeaderFontFamily: token("font-sans"),
  studioPanelHeaderFontWeight: 600,

  gridFontFamily: token("font-sans"),
  gridFontSize: SIZES.text,
  gridCellTextColor: token("ink"),
  gridHeaderBackgroundColor: token("well-soft"),
  gridHeaderTextColor: token("ink-on-well"),
  gridHeaderFontWeight: 450,
  gridHeaderFontSize: SIZES.support,
  gridHeaderHeight: SIZES.tableHeader,
  gridCellHorizontalPadding: CELL_PADDING,
  gridRowHeight: SIZES.tableRow,
  gridRowBorder: false,
  gridHeaderRowBorder: false,
  gridRowHoverColor: token("surface-hover"),
  gridWrapperBorder: false,

  chartFontFamily: token("font-sans"),
  chartTextColor: token("ink"),
  chartSubtleTextColor: token("ink-muted"),
  chartAxisLineColor: token("hairline"),
  chartGridLineColor: token("well"),
  ...palette,
});
