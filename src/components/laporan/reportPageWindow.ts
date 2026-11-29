/**
 * Pure helpers for high-refresh-rate (120Hz / 144Hz) progressive F4 report page hydration.
 * Keeps initial mount and route exit near-instant by eagerly rendering the opening pages
 * and hydrating upcoming pages in small batches ahead of the scroll position.
 */

export const INITIAL_EAGER_REPORT_PAGES = 6;
export const REPORT_HYDRATION_LOOKAHEAD = 4;

export interface ShouldRenderPageInput {
  index: number;
  eagerCount?: number;
  hydratedIndices: ReadonlySet<number>;
  forceRenderAll?: boolean;
}

export function shouldRenderReportPage({
  index,
  eagerCount = INITIAL_EAGER_REPORT_PAGES,
  hydratedIndices,
  forceRenderAll = false,
}: ShouldRenderPageInput): boolean {
  if (forceRenderAll) return true;
  if (index < eagerCount) return true;
  return hydratedIndices.has(index);
}

export function computeHydrationBatchIndices(
  anchorIndex: number,
  totalPages: number,
  lookbehind = 1,
  lookahead = REPORT_HYDRATION_LOOKAHEAD,
): number[] {
  if (totalPages <= 0) return [];
  const start = Math.max(0, anchorIndex - Math.max(0, lookbehind));
  const end = Math.min(totalPages - 1, anchorIndex + Math.max(0, lookahead));
  const indices: number[] = [];
  for (let i = start; i <= end; i += 1) {
    indices.push(i);
  }
  return indices;
}
