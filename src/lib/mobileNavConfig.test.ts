import test from "node:test";
import assert from "node:assert/strict";
import {
  MOBILE_DOCK_PRIMARY_PATHS,
  MOBILE_NAV_CURVE_PATH,
  resolveMobileDockState,
} from "./mobileNavConfig";

const ALL_MENU_PATHS = [
  "/dashboard",
  "/profil-indikator",
  "/input",
  "/grafik",
  "/laporan",
  "/ikp",
  "/risiko",
  "/survei",
  "/supervisi",
  "/rapat",
  "/pengaturan",
] as const;

test("resolveMobileDockState activates each of the 4 primary dock slots directly", () => {
  for (const path of MOBILE_DOCK_PRIMARY_PATHS) {
    const state = resolveMobileDockState(path, ALL_MENU_PATHS);
    assert.equal(state.activeSlot, path);
    assert.equal(state.isMoreActive, false);
    assert.equal(state.activeSecondaryPath, null);
    assert.equal(state.isCenterActive, path === "/input");
  }
});

test("resolveMobileDockState activates 'more' slot with secondary path for all other 7 menus", () => {
  const secondaryPaths = [
    "/profil-indikator",
    "/ikp",
    "/risiko",
    "/survei",
    "/supervisi",
    "/rapat",
    "/pengaturan",
  ];

  for (const path of secondaryPaths) {
    const state = resolveMobileDockState(path, ALL_MENU_PATHS);
    assert.equal(state.activeSlot, "more");
    assert.equal(state.isMoreActive, true);
    assert.equal(state.isCenterActive, false);
    assert.equal(state.activeSecondaryPath, path);
  }
});

test("resolveMobileDockState handles unknown or empty paths safely", () => {
  assert.deepEqual(resolveMobileDockState("", ALL_MENU_PATHS), {
    activeSlot: null,
    isCenterActive: false,
    isMoreActive: false,
    activeSecondaryPath: null,
  });

  assert.deepEqual(resolveMobileDockState("/unknown", ALL_MENU_PATHS), {
    activeSlot: null,
    isCenterActive: false,
    isMoreActive: false,
    activeSecondaryPath: null,
  });
});

test("MOBILE_NAV_CURVE_PATH is a closed symmetrical SVG path centered at x=196", () => {
  assert.ok(MOBILE_NAV_CURVE_PATH.startsWith("M 30 14"));
  assert.ok(MOBILE_NAV_CURVE_PATH.includes("196 2"));
  assert.ok(MOBILE_NAV_CURVE_PATH.endsWith("Z"));
});
