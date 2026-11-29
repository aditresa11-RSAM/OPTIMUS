import test from "node:test";
import assert from "node:assert/strict";
import {
  INITIAL_EAGER_REPORT_PAGES,
  shouldRenderReportPage,
  computeHydrationBatchIndices,
} from "./reportPageWindow";

test("eagerly renders opening pages on initial mount", () => {
  const empty = new Set<number>();
  for (let i = 0; i < INITIAL_EAGER_REPORT_PAGES; i += 1) {
    assert.equal(
      shouldRenderReportPage({ index: i, hydratedIndices: empty }),
      true,
    );
  }
  assert.equal(
    shouldRenderReportPage({
      index: INITIAL_EAGER_REPORT_PAGES,
      hydratedIndices: empty,
    }),
    false,
  );
});

test("renders hydrated pages and forces all pages for print/export", () => {
  const hydrated = new Set<number>([10, 11]);
  assert.equal(
    shouldRenderReportPage({ index: 10, hydratedIndices: hydrated }),
    true,
  );
  assert.equal(
    shouldRenderReportPage({ index: 50, hydratedIndices: hydrated }),
    false,
  );
  assert.equal(
    shouldRenderReportPage({
      index: 50,
      hydratedIndices: hydrated,
      forceRenderAll: true,
    }),
    true,
  );
});

test("computes clamped lookbehind/lookahead hydration batch", () => {
  assert.deepEqual(computeHydrationBatchIndices(0, 10, 1, 3), [0, 1, 2, 3]);
  assert.deepEqual(computeHydrationBatchIndices(5, 10, 1, 2), [4, 5, 6, 7]);
  assert.deepEqual(computeHydrationBatchIndices(9, 10, 1, 4), [8, 9]);
  assert.deepEqual(computeHydrationBatchIndices(0, 0, 1, 4), []);
});
