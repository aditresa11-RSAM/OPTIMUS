export type ReportPageLayoutMode = "double" | "single";

export const MIN_REPORT_ZOOM = 35;
export const MAX_REPORT_ZOOM = 150;
export const REPORT_ZOOM_STEP = 5;

/** Physical F4 width (215mm) in CSS pixels at standard 96 DPI (~812.6px) */
export const F4_WIDTH_PX = (215 / 25.4) * 96;

/** Horizontal gap between 2 side-by-side pages in CSS pixels */
export const DOUBLE_PAGE_GAP_PX = 24;

/** Clamp any zoom percentage to the supported [MIN_REPORT_ZOOM, MAX_REPORT_ZOOM] range */
export function clampReportZoom(value: number): number {
  if (!Number.isFinite(value)) return 66;
  return Math.max(MIN_REPORT_ZOOM, Math.min(MAX_REPORT_ZOOM, Math.round(value)));
}

/** Step zoom up or down by REPORT_ZOOM_STEP */
export function stepReportZoom(
  current: number,
  direction: "in" | "out",
  step: number = REPORT_ZOOM_STEP,
): number {
  const delta = direction === "in" ? step : -step;
  return clampReportZoom(current + delta);
}

/**
 * Convert a zoom percentage to a normalized [0..1] vertical slider ratio
 * (0 = bottom / MIN_REPORT_ZOOM, 1 = top / MAX_REPORT_ZOOM).
 */
export function zoomToSliderRatio(zoom: number): number {
  const clamped = clampReportZoom(zoom);
  return (clamped - MIN_REPORT_ZOOM) / (MAX_REPORT_ZOOM - MIN_REPORT_ZOOM);
}

/**
 * Convert a normalized [0..1] vertical slider ratio back into a clamped zoom percentage.
 */
export function sliderRatioToZoom(ratio: number): number {
  const safeRatio = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
  return clampReportZoom(
    MIN_REPORT_ZOOM + safeRatio * (MAX_REPORT_ZOOM - MIN_REPORT_ZOOM),
  );
}

/**
 * Compute an optimal default zoom percentage so 2 side-by-side F4 pages (or 1 single page)
 * fit comfortably inside the available viewer width alongside the floating right control bar.
 */
export function computeFitReportZoom(
  viewerWidthPx: number,
  layoutMode: ReportPageLayoutMode,
): number {
  // Reserve minimal room for the ultra-slim right-edge floating control bar (~36px) + breathing margin
  const reservedHorizontalPx = layoutMode === "double" ? 64 : 56;
  const usableWidth = Math.max(320, viewerWidthPx - reservedHorizontalPx);

  if (layoutMode === "double") {
    const neededPerPage = (usableWidth - DOUBLE_PAGE_GAP_PX) / 2;
    const rawPct = Math.floor((neededPerPage / F4_WIDTH_PX) * 100);
    return clampReportZoom(Math.min(74, Math.max(MIN_REPORT_ZOOM, rawPct)));
  }

  const rawPct = Math.floor((usableWidth / F4_WIDTH_PX) * 100);
  return clampReportZoom(Math.min(100, Math.max(MIN_REPORT_ZOOM, rawPct)));
}
