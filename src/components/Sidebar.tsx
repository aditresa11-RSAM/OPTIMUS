import React, { useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useStore } from "@/store/useStore";
import {
  DashboardMinimalIcon,
  ProfilIndikatorMinimalIcon,
  InputDataMinimalIcon,
  GrafikCapaianMinimalIcon,
  LaporanMutuMinimalIcon,
  IkpMinimalIcon,
  RisikoMinimalIcon,
  SurveiBudayaMinimalIcon,
  SupervisiMutuMinimalIcon,
  RapatKoordinasiMinimalIcon,
  PengaturanMinimalIcon,
  HospitalMinimalIcon,
  UserMinimalIcon,
  SignOutMinimalIcon,
  CaretLeftMinimalIcon,
  CaretRightMinimalIcon,
} from "./SidebarIcons";

const MENU_ITEMS = [
  { name: "Dashboard", path: "/dashboard", icon: DashboardMinimalIcon },
  { name: "Profil Indikator", path: "/profil-indikator", icon: ProfilIndikatorMinimalIcon },
  { name: "Input Data", path: "/input", icon: InputDataMinimalIcon },
  { name: "Grafik Capaian", path: "/grafik", icon: GrafikCapaianMinimalIcon },
  { name: "Laporan Mutu", path: "/laporan", icon: LaporanMutuMinimalIcon },
  { name: "Insiden Pasien (IKP)", path: "/ikp", icon: IkpMinimalIcon },
  { name: "Manajemen Risiko", path: "/risiko", icon: RisikoMinimalIcon },
  { name: "Survei Budaya", path: "/survei", icon: SurveiBudayaMinimalIcon },
  { name: "Supervisi Mutu", path: "/supervisi", icon: SupervisiMutuMinimalIcon },
  { name: "Rapat & Koordinasi", path: "/rapat", icon: RapatKoordinasiMinimalIcon },
  { name: "Pengaturan", path: "/pengaturan", icon: PengaturanMinimalIcon },
] as const;

const Sidebar = React.memo(function Sidebar() {
  const router = useRouter();
  const hospitalLogo = useStore((state) => state.hospitalLogo);
  const sidebarMinimized = useStore((state) => state.sidebarMinimized);
  const setSidebarMinimized = useStore((state) => state.setSidebarMinimized);

  const currentPath = router.pathname || "";
  const prefetchedRef = useRef<Set<string>>(new Set());

  const handlePrefetch = useCallback(
    (path: string) => {
      if (prefetchedRef.current.has(path) || path === currentPath) return;
      prefetchedRef.current.add(path);
      void router.prefetch(path).catch(() => {
        prefetchedRef.current.delete(path);
      });
    },
    [router, currentPath],
  );

  // Idle-prefetch core routes softly after first paint so menu switching feels instantaneous
  useEffect(() => {
    if (typeof window === "undefined") return;
    const coreRoutes = ["/dashboard", "/profil-indikator", "/input", "/grafik", "/ikp"];
    const idleCb = (window as any).requestIdleCallback
      ? (window as any).requestIdleCallback
      : (fn: () => void) => window.setTimeout(fn, 600);
    const cancelIdle = (window as any).cancelIdleCallback
      ? (window as any).cancelIdleCallback
      : window.clearTimeout;

    const handle = idleCb(() => {
      coreRoutes.forEach((p) => handlePrefetch(p));
    });
    return () => cancelIdle(handle);
  }, [handlePrefetch]);

  return (
    <>
      {/* Desktop Sidebar — GPU-composited fixed layer */}
      <aside
        id="main-sidebar"
        className={`hidden md:flex fixed inset-y-0 left-0 z-50 ${
          sidebarMinimized ? "w-20" : "w-64"
        } bg-[#10a37f] text-white flex-col justify-between border-r border-[#0e8f6e]/60 shadow-[4px_0_24px_rgba(16,163,127,0.18)] transition-[width] duration-200 ease-out font-sans transform-gpu [contain:layout_style_paint]`}
      >
        {/* Header & Logo */}
        <div
          className={`relative h-[88px] flex items-center ${
            sidebarMinimized ? "justify-center px-2" : "px-4"
          } border-b border-[#0e8f6e]/50 bg-white/5 w-full`}
        >
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#f59e0b] via-[#ded92d] to-[#f59e0b] shadow-[0_2px_15px_rgba(222,217,45,0.8)] z-40" />
          <div
            className={`flex items-center ${
              sidebarMinimized ? "justify-center" : "gap-3"
            } w-full min-w-0`}
          >
            <div className="h-10 w-10 rounded-xl bg-white border border-emerald-500/10 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-lg p-0.5">
              {hospitalLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={hospitalLogo}
                  alt="Logo RS"
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              ) : (
                <HospitalMinimalIcon className="text-[#10a37f] h-5 w-5" />
              )}
            </div>
            {!sidebarMinimized && (
              <div className="flex flex-col min-w-0">
                <span className="font-extrabold text-[15px] tracking-tight text-white leading-tight truncate drop-shadow-sm">
                  UOBK RSUD AL-MULK
                </span>
                <span className="text-[12.5px] font-bold leading-none mt-1 text-[#f3ed59] drop-shadow-sm">
                  Kota Sukabumi
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Primary Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-hide overscroll-y-contain">
          {MENU_ITEMS.map((item) => {
            const isActive = currentPath === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                prefetch={false}
                onMouseEnter={() => handlePrefetch(item.path)}
                onFocus={() => handlePrefetch(item.path)}
                className={`group relative flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-[background-color,color,border-color,box-shadow] duration-150 ease-out select-none overflow-hidden ${
                  isActive
                    ? "bg-white/[0.16] text-white font-bold shadow-[0_4px_12px_rgba(0,30,15,0.22),0_1px_3px_rgba(0,0,0,0.12)] border border-white/25"
                    : "text-white hover:text-white hover:bg-white/10 border border-transparent"
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-[18%] bottom-[18%] w-[3px] rounded-r-md bg-gradient-to-b from-[#f3ed59] to-[#f59e0b] shadow-[0_0_10px_rgba(243,237,89,0.7)]" />
                )}
                <div
                  className={`flex items-center justify-center transition-transform duration-150 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 will-change-transform ${
                    sidebarMinimized ? "mx-auto" : ""
                  }`}
                >
                  <Icon
                    className={`h-[20px] w-[20px] text-white transition-transform duration-150 ${
                      isActive ? "drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]" : ""
                    }`}
                  />
                </div>
                {!sidebarMinimized && (
                  <span className="text-white">
                    {item.name}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Information Profile Footer */}
        <div
          className={`p-4 border-t border-[#0e8f6e]/50 bg-black/10 flex flex-col gap-3 ${
            sidebarMinimized ? "items-center" : ""
          }`}
        >
          <div className={`flex items-center ${sidebarMinimized ? "justify-center" : "gap-3"} w-full`}>
            <div className="h-10 w-10 rounded-[14px] bg-white/10 flex items-center justify-center border border-white/10 shadow-sm shrink-0">
              <UserMinimalIcon className="h-[22px] w-[22px] text-white" />
            </div>
            {!sidebarMinimized && (
              <div className="flex flex-col min-w-0 flex-1">
                <span
                  className="text-xs truncate font-sans tracking-wide"
                  style={{ color: "#cffae5", fontWeight: "bold" }}
                >
                  Pengguna
                </span>
                <span
                  className="text-emerald-100/80 truncate"
                  style={{ color: "#f3ed59", fontWeight: "bold", fontSize: "13px" }}
                >
                  Tim Mutu RS
                </span>
              </div>
            )}
          </div>

          <div className={`flex items-center gap-2 w-full ${sidebarMinimized ? "flex-col" : ""}`}>
            {!sidebarMinimized && (
              <div className="flex-1">
                <Link
                  href="/"
                  onClick={() => {
                    localStorage.removeItem("welcome_seen");
                  }}
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white/10 hover:bg-white/20 active:scale-[0.98] border border-white/10 hover:border-white/20 text-white text-xs font-bold rounded-[14px] shadow-sm transition-[background-color,border-color,transform] duration-150 cursor-pointer select-none"
                >
                  <SignOutMinimalIcon className="h-4 w-4 text-white" />
                  <span className="text-white">Keluar</span>
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSidebarMinimized(!sidebarMinimized)}
              className="flex items-center justify-center bg-white/10 hover:bg-white/20 active:scale-95 border border-white/10 hover:border-white/20 text-white rounded-[14px] transition-[background-color,border-color,transform] duration-150 w-10 h-10 shrink-0 cursor-pointer"
              title={sidebarMinimized ? "Perbesar Sidebar" : "Perkecil Sidebar"}
            >
              {sidebarMinimized ? <CaretRightMinimalIcon size={18} /> : <CaretLeftMinimalIcon size={18} />}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Horizontal Slider Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#10a37f] border-t border-[#0e8f6e]/60 shadow-[0_-10px_20px_rgba(0,0,0,0.1)] pb-safe transform-gpu [contain:layout_style_paint]">
        <div className="flex items-center overflow-x-auto px-2 py-2 gap-1.5 scrollbar-hide snap-x overscroll-x-contain">
          {MENU_ITEMS.map((item) => {
            const isActive = currentPath === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                prefetch={false}
                onTouchStart={() => handlePrefetch(item.path)}
                className={`group snap-center shrink-0 flex flex-col items-center justify-center min-w-[76px] px-2 py-2 rounded-xl transition-[background-color,color] duration-150 select-none ${
                  isActive
                    ? "text-white bg-white/[0.15] font-bold shadow-[0_3px_8px_rgba(0,30,15,0.3),0_1px_2px_rgba(0,0,0,0.15)] border border-white/20"
                    : "text-white hover:bg-white/10 hover:text-white border border-transparent"
                }`}
              >
                <div className="flex items-center justify-center mb-1 transition-transform duration-150 group-hover:-translate-y-0.5">
                  <Icon
                    className={`h-5 w-5 text-white ${
                      isActive ? "drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]" : ""
                    }`}
                  />
                </div>
                <span
                  className={`text-[10px] text-center leading-tight text-white ${
                    isActive ? "font-bold" : "font-semibold"
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}

          {/* Mobile Logout Button */}
          <div className="snap-center shrink-0 flex items-center justify-center px-1.5 min-w-[90px]">
            <div className="w-full">
              <Link
                href="/"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.removeItem("welcome_seen");
                  }
                }}
                className="flex items-center justify-center gap-1.5 w-full py-1.5 px-3.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[11px] font-bold rounded-[14px] shadow-sm cursor-pointer whitespace-nowrap select-none transition-colors duration-150"
              >
                <SignOutMinimalIcon className="h-4 w-4 text-white" />
                <span>Keluar</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
});

export default Sidebar;
