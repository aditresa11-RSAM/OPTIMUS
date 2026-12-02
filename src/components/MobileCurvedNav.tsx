import React, { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { Menu, Lock, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  MOBILE_NAV_CURVE_PATH,
  resolveMobileDockState,
} from "@/lib/mobileNavConfig";
import {
  SignOutMinimalIcon,
  UserMinimalIcon,
  type MinimalIconProps,
} from "./SidebarIcons";

export interface MobileNavMenuItem {
  readonly name: string;
  readonly path: string;
  readonly icon: React.ComponentType<MinimalIconProps>;
}

interface MobileCurvedNavProps {
  menuItems: readonly MobileNavMenuItem[];
  currentPath: string;
  canAccessSettings: boolean;
  displayName: string;
  onPrefetch: (path: string) => void;
  onLockedSettingsClick: () => void;
  onLogout: () => void;
}

const HALO_DOT_ANGLES = Array.from({ length: 16 }, (_, idx) => idx * 22.5);

export default function MobileCurvedNav({
  menuItems,
  currentPath,
  canAccessSettings,
  displayName,
  onPrefetch,
  onLockedSettingsClick,
  onLogout,
}: MobileCurvedNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const gradientId = useId();

  // Close drawer automatically whenever route changes
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setMenuOpen(false));
    return () => window.cancelAnimationFrame(id);
  }, [currentPath]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const itemByPath = useMemo(() => {
    const map = new Map<string, MobileNavMenuItem>();
    menuItems.forEach((item) => map.set(item.path, item));
    return map;
  }, [menuItems]);

  const allPaths = useMemo(() => menuItems.map((m) => m.path), [menuItems]);
  const dockState = useMemo(
    () => resolveMobileDockState(currentPath, allPaths),
    [currentPath, allPaths],
  );

  const dashboardItem = itemByPath.get("/dashboard");
  const grafikItem = itemByPath.get("/grafik");
  const inputItem = itemByPath.get("/input");
  const laporanItem = itemByPath.get("/laporan");
  const activeSecondaryItem = dockState.activeSecondaryPath
    ? itemByPath.get(dockState.activeSecondaryPath)
    : undefined;

  const renderDockLink = (item: MobileNavMenuItem | undefined) => {
    if (!item) return <div />;
    const isActive = dockState.activeSlot === item.path && !menuOpen;
    const Icon = item.icon;

    return (
      <Link
        href={item.path}
        prefetch={false}
        onTouchStart={() => onPrefetch(item.path)}
        aria-label={item.name}
        title={item.name}
        data-testid={`mobile-nav-item-${item.path.replace("/", "")}`}
        className="group relative flex flex-col items-center justify-center h-full w-full select-none focus-visible:outline-none"
      >
        <span
          className={`flex items-center justify-center transition-all duration-200 ${
            isActive
              ? "text-white -translate-y-0.5 scale-105 drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
              : "text-white/75 group-hover:text-white group-active:scale-95"
          }`}
        >
          <Icon className="h-[22px] w-[22px]" />
        </span>

        {/* Crisp Active Dot Indicator (matching reference design) */}
        <span
          aria-hidden="true"
          className={`mt-1.5 h-[5px] w-[5px] rounded-full transition-all duration-200 ${
            isActive
              ? "bg-[#f3ed59] opacity-100 scale-100 shadow-[0_0_8px_rgba(243,237,89,0.95)]"
              : "bg-[#f3ed59] opacity-0 scale-0"
          }`}
        />
      </Link>
    );
  };

  const CenterIcon = inputItem?.icon;
  const MoreActiveIcon = activeSecondaryItem?.icon;

  return (
    <>
      {/* Backdrop & Floating All-Menu Sheet (triggered from 5th dock slot) */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              key="mobile-menu-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMenuOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px]"
              aria-hidden="true"
            />

            <motion.div
              key="mobile-menu-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Semua Menu Navigasi"
              data-testid="mobile-all-menus-sheet"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="md:hidden fixed bottom-[98px] left-3.5 right-3.5 z-50 mx-auto max-w-[392px] rounded-[28px] bg-[#1F7A63] border border-white/18 shadow-[0_18px_42px_rgba(12,56,44,0.45),0_4px_14px_rgba(0,0,0,0.2)] text-white p-4 font-sans"
            >
              {/* Role Profile & Logout Header inside Sheet */}
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/15">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-9 w-9 rounded-xl bg-white/12 border border-white/15 flex items-center justify-center shrink-0">
                    <UserMinimalIcon className="h-[19px] w-[19px] text-white" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100/80 leading-tight">
                      Pengguna
                    </span>
                    <span className="text-xs font-extrabold text-[#f3ed59] truncate leading-tight mt-0.5">
                      {displayName}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="mobile-menu-logout-btn"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/12 hover:bg-white/20 active:scale-95 border border-white/15 text-white text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                >
                  <SignOutMinimalIcon className="h-3.5 w-3.5 text-white" />
                  <span>Keluar</span>
                </button>
              </div>

              {/* Full Menu Grid — All 11 Existing Icons Preserved */}
              <div className="grid grid-cols-3 gap-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPath === item.path;
                  const isLockedSettings =
                    item.path === "/pengaturan" && !canAccessSettings;

                  if (isLockedSettings) {
                    return (
                      <button
                        key={item.path}
                        type="button"
                        data-testid="mobile-sheet-pengaturan-locked"
                        onClick={() => {
                          setMenuOpen(false);
                          onLockedSettingsClick();
                        }}
                        className="relative flex flex-col items-center justify-center gap-1.5 px-2 py-2.5 rounded-2xl bg-white/[0.05] hover:bg-white/12 border border-transparent text-white/80 transition-colors cursor-pointer select-none"
                      >
                        <div className="relative flex items-center justify-center">
                          <Icon className="h-5 w-5 text-white/85" />
                          <Lock
                            className="h-2.5 w-2.5 text-[#f3ed59] absolute -top-1 -right-2"
                            aria-hidden="true"
                          />
                        </div>
                        <span className="text-[10px] font-semibold text-center leading-tight text-white/85 line-clamp-2">
                          {item.name}
                        </span>
                      </button>
                    );
                  }

                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      prefetch={false}
                      onTouchStart={() => onPrefetch(item.path)}
                      onClick={() => setMenuOpen(false)}
                      data-testid={`mobile-sheet-item-${item.path.replace("/", "")}`}
                      className={`relative flex flex-col items-center justify-center gap-1.5 px-2 py-2.5 rounded-2xl transition-all select-none ${
                        isActive
                          ? "bg-white/[0.18] border border-white/30 text-white shadow-[0_4px_12px_rgba(0,30,15,0.25)]"
                          : "bg-white/[0.05] hover:bg-white/12 border border-transparent text-white/90"
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#f3ed59] shadow-[0_0_6px_rgba(243,237,89,0.9)]"
                        />
                      )}
                      <Icon className="h-5 w-5 text-white shrink-0" />
                      <span
                        className={`text-[10px] text-center leading-tight text-white line-clamp-2 ${
                          isActive ? "font-bold" : "font-semibold"
                        }`}
                      >
                        {item.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* FLOATING CURVED-CREST MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Navigasi Utama Mobile"
        data-testid="mobile-curved-nav"
        className="md:hidden fixed bottom-3 left-0 right-0 z-50 px-3.5 pb-safe pointer-events-none flex justify-center"
      >
        <div className="pointer-events-auto relative w-full max-w-[392px] h-[74px] select-none">
          {/* Sculptural Curved Pill Backdrop in Exact Navigation Color (#1F7A63) */}
          <svg
            viewBox="0 0 392 74"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full overflow-visible drop-shadow-[0_12px_24px_rgba(20,82,66,0.34)] drop-shadow-[0_3px_8px_rgba(0,0,0,0.18)]"
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#23886f" />
                <stop offset="48%" stopColor="#1F7A63" />
                <stop offset="100%" stopColor="#196652" />
              </linearGradient>
            </defs>
            <path
              d={MOBILE_NAV_CURVE_PATH}
              fill={`url(#${gradientId})`}
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth="1"
            />
          </svg>

          {/* 5 Symmetrical Navigation Slots */}
          <div className="relative z-10 grid grid-cols-5 items-center h-[60px] mt-[14px] px-2.5">
            {/* Slot 1: Dashboard */}
            {renderDockLink(dashboardItem)}

            {/* Slot 2: Grafik Capaian */}
            {renderDockLink(grafikItem)}

            {/* Slot 3: Center Glowing Orb Nestled in Curved Crest (Input Data) */}
            <div className="relative flex items-center justify-center h-full">
              {inputItem && CenterIcon && (
                <Link
                  href={inputItem.path}
                  prefetch={false}
                  onTouchStart={() => onPrefetch(inputItem.path)}
                  aria-label={inputItem.name}
                  title={inputItem.name}
                  data-testid="mobile-nav-center-orb"
                  className="group relative -mt-[14px] flex items-center justify-center focus-visible:outline-none"
                >
                  {/* Subtle Dotted Radial Aura Halo (matching reference orb glow) */}
                  <svg
                    viewBox="0 0 68 68"
                    aria-hidden="true"
                    className="absolute -inset-[9px] w-[66px] h-[66px] pointer-events-none"
                  >
                    {HALO_DOT_ANGLES.map((deg) => {
                      const rad = (deg * Math.PI) / 180;
                      const cx = 34 + 29 * Math.cos(rad);
                      const cy = 34 + 29 * Math.sin(rad);
                      return (
                        <circle
                          key={deg}
                          cx={cx.toFixed(2)}
                          cy={cy.toFixed(2)}
                          r={dockState.isCenterActive ? "1.15" : "0.95"}
                          fill={
                            dockState.isCenterActive
                              ? "rgba(243, 237, 89, 0.72)"
                              : "rgba(255, 255, 255, 0.34)"
                          }
                        />
                      );
                    })}
                  </svg>

                  {/* Glowing Circular Hub Button */}
                  <span
                    className={`relative z-10 flex items-center justify-center w-[48px] h-[48px] rounded-full transition-all duration-200 group-active:scale-95 ${
                      dockState.isCenterActive && !menuOpen
                        ? "bg-gradient-to-b from-[#289a7d] to-[#176450] ring-[2.5px] ring-[#f3ed59] shadow-[0_0_20px_rgba(243,237,89,0.62),inset_0_1px_3px_rgba(255,255,255,0.4)] scale-[1.04]"
                        : "bg-gradient-to-b from-[#23886f] to-[#165E4C] ring-2 ring-[#f3ed59]/85 hover:ring-[#f3ed59] shadow-[0_0_14px_rgba(243,237,89,0.38),inset_0_1px_2px_rgba(255,255,255,0.28)]"
                    }`}
                  >
                    <CenterIcon className="h-[22px] w-[22px] text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]" />
                  </span>
                </Link>
              )}
            </div>

            {/* Slot 4: Laporan Mutu */}
            {renderDockLink(laporanItem)}

            {/* Slot 5: All Menus Drawer Toggle (shows active secondary icon if on another menu) */}
            <button
              type="button"
              data-testid="mobile-nav-more-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={
                menuOpen
                  ? "Tutup Semua Menu"
                  : activeSecondaryItem
                    ? `Menu (${activeSecondaryItem.name})`
                    : "Semua Menu"
              }
              title={
                activeSecondaryItem ? activeSecondaryItem.name : "Semua Menu"
              }
              className="group relative flex flex-col items-center justify-center h-full w-full select-none cursor-pointer focus-visible:outline-none"
            >
              <span
                className={`flex items-center justify-center transition-all duration-200 ${
                  menuOpen || dockState.isMoreActive
                    ? "text-white -translate-y-0.5 scale-105 drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
                    : "text-white/75 group-hover:text-white group-active:scale-95"
                }`}
              >
                {menuOpen ? (
                  <X className="h-[22px] w-[22px]" strokeWidth={2.25} />
                ) : MoreActiveIcon ? (
                  <MoreActiveIcon className="h-[22px] w-[22px]" />
                ) : (
                  <Menu className="h-[22px] w-[22px]" strokeWidth={2.15} />
                )}
              </span>

              <span
                aria-hidden="true"
                className={`mt-1.5 h-[5px] w-[5px] rounded-full transition-all duration-200 ${
                  menuOpen || dockState.isMoreActive
                    ? "bg-[#f3ed59] opacity-100 scale-100 shadow-[0_0_8px_rgba(243,237,89,0.95)]"
                    : "bg-[#f3ed59] opacity-0 scale-0"
                }`}
              />
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
