export const MOBILE_DOCK_PRIMARY_PATHS = [
  "/dashboard",
  "/grafik",
  "/input",
  "/laporan",
] as const;

export type MobileDockPrimaryPath = (typeof MOBILE_DOCK_PRIMARY_PATHS)[number];

export interface MobileDockState {
  activeSlot: MobileDockPrimaryPath | "more" | null;
  isCenterActive: boolean;
  isMoreActive: boolean;
  activeSecondaryPath: string | null;
}

const PRIMARY_SET = new Set<string>(MOBILE_DOCK_PRIMARY_PATHS);

/**
 * Resolves which slot of the 5-slot curved mobile bottom dock should appear active
 * for any given route path in the app.
 */
export function resolveMobileDockState(
  currentPath: string,
  allMenuPaths: readonly string[],
): MobileDockState {
  if (!currentPath) {
    return {
      activeSlot: null,
      isCenterActive: false,
      isMoreActive: false,
      activeSecondaryPath: null,
    };
  }

  if (PRIMARY_SET.has(currentPath)) {
    return {
      activeSlot: currentPath as MobileDockPrimaryPath,
      isCenterActive: currentPath === "/input",
      isMoreActive: false,
      activeSecondaryPath: null,
    };
  }

  if (allMenuPaths.includes(currentPath)) {
    return {
      activeSlot: "more",
      isCenterActive: false,
      isMoreActive: true,
      activeSecondaryPath: currentPath,
    };
  }

  return {
    activeSlot: null,
    isCenterActive: false,
    isMoreActive: false,
    activeSecondaryPath: null,
  };
}

/**
 * Symmetrical SVG path (viewBox 0 0 392 74) for the floating pill navigation bar
 * with semicircular stadium ends and a smooth central crest cradling the center orb.
 */
export const MOBILE_NAV_CURVE_PATH =
  "M 30 14 L 122 14 C 149 14 162 2 196 2 C 230 2 243 14 270 14 L 362 14 A 30 30 0 0 1 362 74 L 30 74 A 30 30 0 0 1 30 14 Z";
