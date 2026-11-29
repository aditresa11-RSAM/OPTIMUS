import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/store/useStore";
import { motion } from "motion/react";
import { supabase } from "@/lib/supabase";
import {
  SquaresFour,
  ClipboardText,
  NotePencil,
  ChartBar,
  FileText,
  WarningDiamond,
  ShieldCheck,
  UsersFour,
  CheckSquareOffset,
  GearSix,
  Hospital,
  UserCircle,
  SignOut,
  CaretLeft,
  CaretRight,
} from "@phosphor-icons/react";

export default function Sidebar() {
  const hospitalLogo = useStore((state) => state.hospitalLogo);
  const setHospitalLogo = useStore((state) => state.setHospitalLogo);
  const sidebarMinimized = useStore((state) => state.sidebarMinimized);
  const setSidebarMinimized = useStore((state) => state.setSidebarMinimized);

  const [currentPath, setCurrentPath] = useState("");

  // Safely capture path on the client side to avoid NextRouter prerendering warnings
  useEffect(() => {
    setTimeout(() => {
      setCurrentPath(window.location.pathname);
    }, 0);
  }, []);

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: SquaresFour },
    { name: "Profil Indikator", path: "/profil-indikator", icon: ClipboardText },
    { name: "Input Data", path: "/input", icon: NotePencil },
    { name: "Grafik Capaian", path: "/grafik", icon: ChartBar },
    { name: "Laporan Mutu", path: "/laporan", icon: FileText },
    { name: "Insiden Pasien (IKP)", path: "/ikp", icon: WarningDiamond },
    { name: "Manajemen Risiko", path: "/risiko", icon: ShieldCheck },
    { name: "Survei Budaya", path: "/survei", icon: UsersFour },
    { name: "Supervisi Mutu", path: "/supervisi", icon: CheckSquareOffset },
    { name: "Pengaturan", path: "/pengaturan", icon: GearSix },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        id="main-sidebar"
        className={`hidden md:flex fixed inset-y-0 left-0 z-50 ${sidebarMinimized ? 'w-20' : 'w-64'} bg-[#10a37f] text-white flex-col justify-between border-r border-[#0e8f6e]/60 shadow-[4px_0_24px_rgba(16,163,127,0.18)] transition-all duration-300 font-sans`}
      >
        {/* Header & Logo */}
        <div className={`relative h-[88px] flex items-center ${sidebarMinimized ? 'justify-center px-2' : 'px-4'} border-b border-[#0e8f6e]/50 bg-white/5 backdrop-blur-sm transition-all duration-300 w-full`}>
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#f59e0b] via-[#ded92d] to-[#f59e0b] shadow-[0_2px_15px_rgba(222,217,45,0.8)] z-40" />
          <div className={`flex items-center ${sidebarMinimized ? 'justify-center' : 'gap-3'} w-full min-w-0 transition-all duration-300`}>
            <div className="h-10 w-10 rounded-xl bg-white border border-emerald-500/10 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-lg p-0.5">
              {hospitalLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={hospitalLogo}
                  alt="Logo RS"
                  className="h-full w-full object-contain"
                />
              ) : (
                <Hospital weight="duotone" className="text-[#10a37f] h-5 w-5" />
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
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-hide">
          {menuItems.map((item, index) => {
            const isActive = currentPath === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setCurrentPath(item.path)}
                className={`group relative flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ease-in-out select-none overflow-hidden ${
                  isActive
                    ? "bg-white/[0.12] text-[#f3ed59] font-bold shadow-[0_4px_12px_rgba(0,30,15,0.22),0_1px_3px_rgba(0,0,0,0.12)] border border-white/15"
                    : "text-white hover:text-white hover:bg-white/10 border border-transparent"
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-[18%] bottom-[18%] w-[3px] rounded-r-md bg-gradient-to-b from-[#f3ed59] to-[#f59e0b] shadow-[0_0_10px_rgba(243,237,89,0.7)]"></div>
                )}
                <motion.div
                  animate={isActive ? { y: [0, -2, 0] } : { y: 0 }}
                  transition={
                    isActive
                      ? { repeat: Infinity, duration: 2.2, ease: "easeInOut" }
                      : undefined
                  }
                  className={`flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 ${
                    sidebarMinimized ? "mx-auto" : ""
                  }`}
                >
                  <Icon
                    weight="duotone"
                    className={`h-5 w-5 transition-colors duration-200 ${
                      isActive
                        ? "text-[#f3ed59] drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
                        : "text-white"
                    }`}
                  />
                </motion.div>
                {!sidebarMinimized && (
                  <span className={`transition-opacity duration-300 ${isActive ? "text-[#f3ed59]" : "text-white"}`}>
                    {item.name}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Information Profile Footer */}
        <div className={`p-4 border-t border-[#0e8f6e]/50 bg-black/10 backdrop-blur-sm flex flex-col gap-3 ${sidebarMinimized ? 'items-center' : ''}`}>
          <div className={`flex items-center ${sidebarMinimized ? 'justify-center' : 'gap-3'} w-full`}>
            <div className="h-10 w-10 rounded-[14px] bg-white/10 flex items-center justify-center border border-white/10 shadow-sm shrink-0">
              <UserCircle weight="duotone" className="h-6 w-6 text-emerald-50" />
            </div>
            {!sidebarMinimized && (
              <div className="flex flex-col min-w-0 flex-1">
                <span 
                  className="text-xs truncate font-sans tracking-wide"
                  style={{ color: "#cffae5", fontWeight: "bold" }}
                >
                  Pengguna
                </span>
                <span className="text-emerald-100/80 truncate" style={{ color: "#f3ed59", fontWeight: "bold", fontSize: "13px" }}>Tim Mutu RS</span>
              </div>
            )}
          </div>
          
          <div className={`flex items-center gap-2 w-full ${sidebarMinimized ? 'flex-col' : ''}`}>
            {!sidebarMinimized && (
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1"
              >
                <Link
                  href="/"
                  onClick={(e) => {
                    localStorage.removeItem("welcome_seen");
                  }}
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white/10 hover:bg-white/20 active:bg-white/5 border border-white/10 hover:border-white/20 text-white text-xs font-bold rounded-[14px] shadow-sm transition-all duration-200 cursor-pointer select-none"
                >
                  <SignOut weight="duotone" className="h-4 w-4" style={{ color: "#f3ed59" }} />
                  <span style={{ color: "#f3ed59" }}>Keluar</span>
                </Link>
              </motion.div>
            )}
            
            <button
              onClick={() => setSidebarMinimized(!sidebarMinimized)}
              className={`flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/20 text-white rounded-[14px] transition-all duration-200 ${sidebarMinimized ? 'w-10 h-10' : 'w-10 h-10 shrink-0'}`}
              title={sidebarMinimized ? "Perbesar Sidebar" : "Perkecil Sidebar"}
            >
              {sidebarMinimized ? <CaretRight weight="bold" size={18} /> : <CaretLeft weight="bold" size={18} />}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Horizontal Slider Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#10a37f] border-t border-[#0e8f6e]/60 shadow-[0_-10px_20px_rgba(0,0,0,0.1)] pb-safe">
        <div className="flex items-center overflow-x-auto px-2 py-2 gap-1.5 scrollbar-hide snap-x">
          {menuItems.map((item) => {
            const isActive = currentPath === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setCurrentPath(item.path)}
                className={`group snap-center shrink-0 flex flex-col items-center justify-center min-w-[76px] px-2 py-2 rounded-xl transition-all select-none ${
                  isActive
                    ? "text-[#f3ed59] bg-white/[0.07] font-bold shadow-[0_3px_8px_rgba(0,30,15,0.3),0_1px_2px_rgba(0,0,0,0.15)] border border-white/10"
                    : "text-white hover:bg-white/10 hover:text-white border border-transparent"
                }`}
              >
                <div className="flex items-center justify-center mb-1 transition-transform group-hover:-translate-y-0.5">
                  <Icon
                    weight="duotone"
                    className={`h-5 w-5 ${
                      isActive
                        ? "text-[#f3ed59] drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
                        : "text-white"
                    }`}
                  />
                </div>
                <span
                  className={`text-[10px] text-center leading-tight ${
                    isActive ? "font-bold text-[#f3ed59]" : "font-semibold text-white"
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}

          {/* Mobile Logout Button with Premium Hospital Blue Gradient Capsule styling */}
          <div className="snap-center shrink-0 flex items-center justify-center px-1.5 min-w-[90px]">
            <div
              className="w-full"
            >
              <Link
                href="/"
                onClick={(e) => {
                  if (typeof window !== "undefined") {
                    localStorage.removeItem("welcome_seen");
                  }
                }}
                className="flex items-center justify-center gap-1.5 w-full py-1.5 px-3.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[11px] font-bold rounded-[14px] shadow-sm cursor-pointer whitespace-nowrap select-none transition-all"
              >
                <SignOut weight="duotone" className="h-4 w-4" />
                <span>Keluar</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
