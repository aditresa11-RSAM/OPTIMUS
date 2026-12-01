import React, { useEffect, useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Lock, ShieldAlert, X, KeyRound } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useRoleStore } from "@/store/useRoleStore";
import {
  getRolePermissions,
  SETTINGS_DENIED_MESSAGE,
} from "@/lib/rolePermissions";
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
  {
    name: "Profil Indikator",
    path: "/profil-indikator",
    icon: ProfilIndikatorMinimalIcon,
  },
  { name: "Input Data", path: "/input", icon: InputDataMinimalIcon },
  { name: "Grafik Capaian", path: "/grafik", icon: GrafikCapaianMinimalIcon },
  { name: "Laporan Mutu", path: "/laporan", icon: LaporanMutuMinimalIcon },
  { name: "Insiden Pasien (IKP)", path: "/ikp", icon: IkpMinimalIcon },
  { name: "Manajemen Risiko", path: "/risiko", icon: RisikoMinimalIcon },
  { name: "Survei Budaya", path: "/survei", icon: SurveiBudayaMinimalIcon },
  { name: "Supervisi Mutu", path: "/supervisi", icon: SupervisiMutuMinimalIcon },
  {
    name: "Rapat & Koordinasi",
    path: "/rapat",
    icon: RapatKoordinasiMinimalIcon,
  },
  { name: "Pengaturan", path: "/pengaturan", icon: PengaturanMinimalIcon },
] as const;

const Sidebar = React.memo(function Sidebar() {
  const router = useRouter();
  const hospitalLogo = useStore((state) => state.hospitalLogo);
  const sidebarMinimized = useStore((state) => state.sidebarMinimized);
  const setSidebarMinimized = useStore((state) => state.setSidebarMinimized);

  const currentRole = useRoleStore((state) => state.currentRole);
  const logout = useRoleStore((state) => state.logout);
  const permissions = getRolePermissions(currentRole);

  const [showSettingsDeniedModal, setShowSettingsDeniedModal] = useState(false);

  const currentPath = router.pathname || "";
  const prefetchedRef = useRef<Set<string>>(new Set());

  const handlePrefetch = useCallback(
    (path: string) => {
      if (path === "/pengaturan" && !permissions.canAccessSettings) return;
      if (prefetchedRef.current.has(path) || path === currentPath) return;
      prefetchedRef.current.add(path);
      void router.prefetch(path).catch(() => {
        prefetchedRef.current.delete(path);
      });
    },
    [router, currentPath, permissions.canAccessSettings],
  );

  // Close settings denied modal on Escape key
  useEffect(() => {
    if (!showSettingsDeniedModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowSettingsDeniedModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showSettingsDeniedModal]);

  // Idle-prefetch core routes softly after first paint so menu switching feels instantaneous
  useEffect(() => {
    if (typeof window === "undefined") return;
    const coreRoutes = [
      "/dashboard",
      "/profil-indikator",
      "/input",
      "/grafik",
      "/ikp",
    ];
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

  const handleLogoutToWelcome = useCallback(async () => {
    await router.push("/");
    logout();
  }, [logout, router]);

  const handleSwitchToTimMutu = useCallback(async () => {
    setShowSettingsDeniedModal(false);
    await router.push("/login?role=tim_mutu");
    logout();
  }, [logout, router]);

  return (
    <>
      {/* Desktop Sidebar — GPU-composited fixed layer */}
      <aside
        id="main-sidebar"
        className={`hidden md:flex fixed inset-y-0 left-0 z-50 ${
          sidebarMinimized ? "w-20" : "w-64"
        } bg-[#1F7A63] text-white flex-col justify-between border-r border-[#165E4C]/70 shadow-[4px_0_24px_rgba(31,122,99,0.24)] transition-[width] duration-200 ease-out font-sans transform-gpu [contain:layout_style_paint]`}
      >
        {/* Header & Logo */}
        <div
          className={`relative h-[88px] flex items-center ${
            sidebarMinimized ? "justify-center px-2" : "px-4"
          } border-b border-[#165E4C]/60 bg-white/5 w-full`}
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
                <HospitalMinimalIcon className="text-[#1F7A63] h-5 w-5" />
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
            const isLockedSettings =
              item.path === "/pengaturan" && !permissions.canAccessSettings;

            if (isLockedSettings) {
              return (
                <button
                  key={item.path}
                  type="button"
                  data-testid="sidebar-pengaturan-locked"
                  onClick={() => setShowSettingsDeniedModal(true)}
                  title={SETTINGS_DENIED_MESSAGE}
                  className="group relative w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-white/80 hover:text-white hover:bg-white/10 border border-transparent transition-[background-color,color] duration-150 ease-out select-none overflow-hidden cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`flex items-center justify-center ${
                        sidebarMinimized ? "mx-auto" : ""
                      }`}
                    >
                      <Icon className="h-[20px] w-[20px] text-white/80" />
                    </div>
                    {!sidebarMinimized && (
                      <span className="text-white/85 truncate">{item.name}</span>
                    )}
                  </div>
                  {!sidebarMinimized && (
                    <Lock
                      className="h-3.5 w-3.5 text-[#f3ed59]/90 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            }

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
                      isActive
                        ? "drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
                        : ""
                    }`}
                  />
                </div>
                {!sidebarMinimized && (
                  <span className="text-white">{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Information Profile Footer */}
        <div
          className={`p-4 border-t border-[#165E4C]/60 bg-black/12 flex flex-col gap-3 ${
            sidebarMinimized ? "items-center" : ""
          }`}
        >
          <div
            className={`flex items-center ${
              sidebarMinimized ? "justify-center" : "gap-3"
            } w-full`}
          >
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
                  data-testid="sidebar-role-label"
                  className="text-emerald-100/80 truncate"
                  style={{
                    color: "#f3ed59",
                    fontWeight: "bold",
                    fontSize: "13px",
                  }}
                >
                  {permissions.displayName}
                </span>
              </div>
            )}
          </div>

          <div
            className={`flex items-center gap-2 w-full ${
              sidebarMinimized ? "flex-col" : ""
            }`}
          >
            {!sidebarMinimized && (
              <div className="flex-1">
                <button
                  type="button"
                  data-testid="sidebar-logout-btn"
                  onClick={handleLogoutToWelcome}
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white/10 hover:bg-white/20 active:scale-[0.98] border border-white/10 hover:border-white/20 text-white text-xs font-bold rounded-[14px] shadow-sm transition-[background-color,border-color,transform] duration-150 cursor-pointer select-none"
                >
                  <SignOutMinimalIcon className="h-4 w-4 text-white" />
                  <span className="text-white">Keluar</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSidebarMinimized(!sidebarMinimized)}
              className="flex items-center justify-center bg-white/10 hover:bg-white/20 active:scale-95 border border-white/10 hover:border-white/20 text-white rounded-[14px] transition-[background-color,border-color,transform] duration-150 w-10 h-10 shrink-0 cursor-pointer"
              title={
                sidebarMinimized ? "Perbesar Sidebar" : "Perkecil Sidebar"
              }
            >
              {sidebarMinimized ? (
                <CaretRightMinimalIcon size={18} />
              ) : (
                <CaretLeftMinimalIcon size={18} />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Horizontal Slider Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#1F7A63] border-t border-[#165E4C]/70 shadow-[0_-10px_20px_rgba(0,0,0,0.14)] pb-safe transform-gpu [contain:layout_style_paint]">
        <div className="flex items-center overflow-x-auto px-2 py-2 gap-1.5 scrollbar-hide snap-x overscroll-x-contain">
          {MENU_ITEMS.map((item) => {
            const isActive = currentPath === item.path;
            const Icon = item.icon;
            const isLockedSettings =
              item.path === "/pengaturan" && !permissions.canAccessSettings;

            if (isLockedSettings) {
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => setShowSettingsDeniedModal(true)}
                  className="group snap-center shrink-0 flex flex-col items-center justify-center min-w-[76px] px-2 py-2 rounded-xl text-white/80 hover:bg-white/10 border border-transparent transition-[background-color,color] duration-150 select-none cursor-pointer"
                >
                  <div className="relative flex items-center justify-center mb-1">
                    <Icon className="h-5 w-5 text-white/85" />
                    <Lock
                      className="h-2.5 w-2.5 text-[#f3ed59] absolute -top-0.5 -right-2"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-[10px] text-center leading-tight text-white/85 font-semibold">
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
                      isActive
                        ? "drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
                        : ""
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
              <button
                type="button"
                onClick={handleLogoutToWelcome}
                className="flex items-center justify-center gap-1.5 w-full py-1.5 px-3.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[11px] font-bold rounded-[14px] shadow-sm cursor-pointer whitespace-nowrap select-none transition-colors duration-150"
              >
                <SignOutMinimalIcon className="h-4 w-4 text-white" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ACCESS DENIED MODAL FOR MENU PENGATURAN (PIC DATA MUTU) */}
      {showSettingsDeniedModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-denied-title"
          data-testid="settings-denied-modal"
          onClick={() => setShowSettingsDeniedModal(false)}
          className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-[0_24px_60px_rgba(15,23,42,0.28)] p-6 space-y-5 font-sans"
          >
            <button
              type="button"
              onClick={() => setShowSettingsDeniedModal(false)}
              aria-label="Tutup pemberitahuan"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div className="space-y-1 pr-5">
                <h3
                  id="settings-denied-title"
                  className="text-base font-extrabold text-slate-900 tracking-tight"
                >
                  Akses Menu Pengaturan Dibatasi
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {SETTINGS_DENIED_MESSAGE}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row-reverse items-center gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                data-testid="settings-denied-close-btn"
                onClick={() => setShowSettingsDeniedModal(false)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1F7A63] hover:bg-[#186350] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Mengerti
              </button>
              <button
                type="button"
                onClick={handleSwitchToTimMutu}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <KeyRound className="h-3.5 w-3.5 text-emerald-700" />
                <span>Masuk sebagai Tim Mutu</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

export default Sidebar;
