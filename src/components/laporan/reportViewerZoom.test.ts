import test from "node:test";
import assert from "node:assert/strict";
import {
  MIN_REPORT_ZOOM,
  MAX_REPORT_ZOOM,
  clampReportZoom,
  stepReportZoom,
  zoomToSliderRatio,
  sliderRatioToZoom,
  computeFitReportZoom,
} from "./reportViewerZoom";

test("clampReportZoom bounds values cleanly", () => {
  assert.equal(clampReportZoom(10), MIN_REPORT_ZOOM);
  assert.equal(clampReportZoom(250), MAX_REPORT_ZOOM);
  assert.equal(clampReportZoom(66.4), 66);
  assert.equal(clampReportZoom(Number.NaN), 66);
});

test("stepReportZoom increments and decrements within limits", () => {
  assert.equal(stepReportZoom(66, "in"), 71);
  assert.equal(stepReportZoom(66, "out"), 61);
  assert.equal(stepReportZoom(MAX_REPORT_ZOOM, "in"), MAX_REPORT_ZOOM);
  assert.equal(stepReportZoom(MIN_REPORT_ZOOM, "out"), MIN_REPORT_ZOOM);
});

test("vertical slider ratio converts symmetrically to zoom", () => {
  assert.equal(zoomToSliderRatio(MIN_REPORT_ZOOM), 0);
  assert.equal(zoomToSliderRatio(MAX_REPORT_ZOOM), 1);
  assert.equal(sliderRatioToZoom(0), MIN_REPORT_ZOOM);
  assert.equal(sliderRatioToZoom(1), MAX_REPORT_ZOOM);
  assert.equal(sliderRatioToZoom(zoomToSliderRatio(66)), 66);
});

test("computeFitReportZoom scales 2-page view to fit embedded and fullscreen widths", () => {
  // Embedded desktop width (~1100px) should fit 2 F4 sheets comfortably around ~60-66%
  const embeddedDouble = computeFitReportZoom(1100, "double");
  assert.ok(embeddedDouble >= 58 && embeddedDouble <= 68, `got ${embeddedDouble}`);

  // Fullscreen desktop width (1440px) should fit 2 F4 sheets cleanly around ~70-74%
  const fullscreenDouble = computeFitReportZoom(1440, "double");
  assert.ok(fullscreenDouble >= 68 && fullscreenDouble <= 74, `got ${fullscreenDouble}`);

  // Single-page mode on desktop caps cleanly at 100%
  assert.equal(computeFitReportZoom(1200, "single"), 100);
});
