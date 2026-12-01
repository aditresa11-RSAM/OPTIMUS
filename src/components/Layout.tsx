import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Sidebar from "./Sidebar";
import { useStore } from "@/store/useStore";
import { useRoleStore } from "@/store/useRoleStore";
import { isPublicRoute } from "@/lib/rolePermissions";
import type { NextRouter } from "next/router";

interface LayoutProps {
  children: React.ReactNode;
  router?: NextRouter;
}

const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
};

// High-precision isolated clock component: updates text in-place with zero remounts or GPU blur churn
const ClockWidget = React.memo(function ClockWidget() {
  const [timeString, setTimeString] = useState<string>("");
  const [dateString, setDateString] = useState<string>("");
  const lastDayRef = useRef<number>(-1);

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const ss = String(now.getSeconds()).padStart(2, "0");
      setTimeString(`${hh}:${mm}:${ss}`);

      const dayKey =
        now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
      if (dayKey !== lastDayRef.current) {
        lastDayRef.current = dayKey;
        setDateString(now.toLocaleDateString("id-ID", DATE_FORMAT_OPTIONS));
      }
    };

    updateDateTime();
    const intervalId = setInterval(updateDateTime, 1000);
    return () => clearInterval(intervalId);
  }, []);

  if (!timeString) return null;

  return (
    <div className="flex items-center bg-white/85 border border-slate-200/70 rounded-full px-3.5 py-2 text-xs font-bold text-gray-700 shadow-[0_4px_16px_rgba(16,163,127,0.06)] select-none transition-shadow duration-200 hover:shadow-[0_6px_20px_rgba(16,163,127,0.10)] gap-2">
      {dateString && (
        <span className="hidden sm:inline text-gray-600 text-[11px] md:text-xs font-semibold">
          {dateString}
        </span>
      )}
      {dateString && (
        <span className="hidden sm:inline text-emerald-400/80 font-semibold font-mono">
          •
        </span>
      )}
      <span className="font-mono tracking-tight text-emerald-600 text-xs md:text-sm font-black tabular-nums">
        {timeString}
      </span>
    </div>
  );
});

export default function Layout({ children, router }: LayoutProps) {
  const sidebarMinimized = useStore((state) => state.sidebarMinimized);
  const isAuthenticated = useRoleStore((state) => state.isAuthenticated);
  const hydrated = useRoleStore((state) => state.hydrated);

  const pathname = router?.pathname || "/";
  const isFullscreenAuthOrWelcome = isPublicRoute(pathname);

  useEffect(() => {
    if (!router || !hydrated) return;
    if (!isFullscreenAuthOrWelcome && !isAuthenticated) {
      void router.replace("/login");
    }
  }, [router, hydrated, isFullscreenAuthOrWelcome, isAuthenticated]);

  if (isFullscreenAuthOrWelcome) {
    return (
      <div
        id="welcome-fullscreen-layout"
        className="min-h-screen bg-slate-950 text-white overflow-x-hidden"
      >
        {children}
      </div>
    );
  }

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center px-6">
        <div className="text-center space-y-2">
          <div className="h-8 w-8 mx-auto rounded-full border-2 border-emerald-400/30 border-t-emerald-400 animate-spin" />
          <p className="text-xs font-semibold text-slate-300">
            Mengarahkan ke halaman akses masuk...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-gray-50 pb-24 md:pb-0">
      {/* Nav Sidebar component handles both desktop and mobile bottom bar */}
      <Sidebar />

      {/* Content flex alignment container */}
      <div
        className={`flex-1 flex flex-col min-h-screen ${
          sidebarMinimized ? "md:pl-20" : "md:pl-64"
        } w-full min-w-0 transition-[padding] duration-200 ease-out`}
      >
        {/* TOP HEADER — GPU-composited opaque surface (zero per-frame backdrop-blur recomposition on 120/144Hz scroll) */}
        <header
          className={`fixed top-0 left-0 right-0 ${
            sidebarMinimized ? "md:left-20" : "md:left-64"
          } z-40 flex items-center justify-between h-16 md:h-[88px] px-4 md:px-8 bg-gradient-to-r from-[#eaedf2] via-[#f1f4f7] to-[#eaedf2] border-b border-slate-200/85 shadow-xs w-full md:w-auto transition-[left] duration-200 ease-out transform-gpu [contain:layout_style_paint]`}
        >
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-400 shadow-[0_2px_15px_rgba(16,163,127,0.8)] z-40" />
          {/* Left Side: Brand Identity Logo */}
          <Link
            href="/dashboard"
            className="flex items-center group py-0.5 select-none focus:outline-hidden transition-transform duration-150"
            title="OPTIMUS - Optimalisasi Sistem Pelaporan Mutu Rumah Sakit"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/optimus_header_logo.png?v=3"
              alt="OPTIMUS - Optimalisasi Sistem Pelaporan Mutu Rumah Sakit"
              decoding="async"
              className="h-11 sm:h-13 md:h-[70px] lg:h-[74px] w-auto max-w-[280px] sm:max-w-[350px] md:max-w-[430px] object-contain select-none transition-transform duration-200 group-hover:scale-[1.02] will-change-transform"
            />
          </Link>

          {/* Right Side: High-Precision Calendar & Clock Widget */}
          <div className="flex items-center gap-2.5">
            <ClockWidget />
          </div>
        </header>

        {/* Primary Page views main insertion wrapper */}
        <main className="flex-1 w-full px-3 sm:px-4 md:px-5 lg:px-6 pt-20 md:pt-[104px] pb-10">
          <div className="w-full max-w-[1920px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
