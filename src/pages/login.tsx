import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { supabase } from "@/lib/supabase";
import { useStore } from "@/store/useStore";
import { useRoleStore } from "@/store/useRoleStore";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Hospital,
  Volume2,
  VolumeX,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface WelcomeSettings {
  id: string;
  image_url: string;
  video_url: string;
  youtube_url: string;
  google_drive_url: string;
  updated_at: string;
}

const DEFAULT_SETTINGS: WelcomeSettings = {
  id: "1",
  image_url: "",
  video_url: "",
  youtube_url: "",
  google_drive_url: "",
  updated_at: "",
};

function getYoutubeVideoId(url: string): string | null {
  if (!url) return null;
  const regExp =
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export default function LoginPage() {
  const router = useRouter();
  const hospitalLogo = useStore((state) => state.hospitalLogo);
  const loginAsTimMutu = useRoleStore((state) => state.loginAsTimMutu);
  const loginAsPicDataMutu = useRoleStore((state) => state.loginAsPicDataMutu);

  const [settings, setSettings] = useState<WelcomeSettings>(DEFAULT_SETTINGS);
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());
  const [mounted, setMounted] = useState(false);
  const [muted, setMuted] = useState(true);

  const [selectedCard, setSelectedCard] = useState<"TIM_MUTU" | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittingRole, setSubmittingRole] = useState<
    "TIM_MUTU" | "PIC_DATA_MUTU" | null
  >(null);

  const passwordInputRef = useRef<HTMLInputElement>(null);

  // Sync clock and hydration flag
  useEffect(() => {
    const rafId = requestAnimationFrame(() => setMounted(true));
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(timer);
    };
  }, []);

  // Auto-open Tim Mutu password panel if redirected with ?role=tim_mutu
  useEffect(() => {
    if (!router.isReady) return;
    if (router.query.role === "tim_mutu") {
      const id = window.setTimeout(() => {
        setSelectedCard("TIM_MUTU");
      }, 60);
      return () => window.clearTimeout(id);
    }
  }, [router.isReady, router.query.role]);

  // Focus password input whenever Tim Mutu card expands
  useEffect(() => {
    if (selectedCard === "TIM_MUTU") {
      const timer = window.setTimeout(() => {
        passwordInputRef.current?.focus();
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [selectedCard]);

  // Load Welcome Page Media Backdrop (cached + live Supabase sync)
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      try {
        const cached = localStorage.getItem("welcome_settings_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && typeof parsed === "object") {
            setSettings(parsed);
          }
        }
      } catch {
        // Ignore malformed cache
      }
    });

    const loadSettings = async () => {
      try {
        const { data } = await supabase
          .from("welcome_settings")
          .select("*")
          .eq("id", "1");
        if (data && data.length > 0) {
          setSettings(data[0]);
        }
      } catch {
        // Silent fallback to deep emerald architectural gradient
      }
    };

    void loadSettings();

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSelectTimMutuCard = () => {
    setErrorMsg("");
    setSelectedCard("TIM_MUTU");
  };

  const handleTimMutuSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRole) return;

    if (!password.trim()) {
      setErrorMsg("Masukkan kata sandi Tim Mutu terlebih dahulu.");
      passwordInputRef.current?.focus();
      return;
    }

    setSubmittingRole("TIM_MUTU");
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "TIM_MUTU",
          password,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok || !json.token) {
        setErrorMsg(
          json.error ||
            "Kata sandi Tim Mutu tidak sesuai. Silakan periksa kembali.",
        );
        setSubmittingRole(null);
        passwordInputRef.current?.focus();
        return;
      }

      try {
        localStorage.setItem("welcome_seen", "true");
      } catch {
        // Ignore storage restrictions
      }
      loginAsTimMutu(json.token);
      await router.push("/dashboard");
    } catch {
      setErrorMsg("Gagal terhubung ke server verifikasi. Silakan coba lagi.");
      setSubmittingRole(null);
    }
  };

  const handlePicDirectEnter = async () => {
    if (submittingRole) return;
    setSubmittingRole("PIC_DATA_MUTU");
    setErrorMsg("");

    try {
      try {
        localStorage.setItem("welcome_seen", "true");
      } catch {
        // Ignore storage restrictions
      }
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "PIC_DATA_MUTU" }),
      });
      const json = await res.json().catch(() => ({}));
      loginAsPicDataMutu(typeof json.token === "string" ? json.token : null);
      await router.push("/dashboard");
    } catch {
      // PIC Data Mutu requires no password; proceed even if network hiccups
      loginAsPicDataMutu(null);
      await router.push("/dashboard");
    }
  };

  const formatWIB = (date: Date) =>
    date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }) + " WIB";

  const getDayText = (date: Date) =>
    date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const ytId = getYoutubeVideoId(settings.youtube_url);
  const isYoutube = Boolean(ytId);
  const isRawVideo = Boolean(settings.video_url);
  const isImage = Boolean(settings.image_url);

  return (
    <div
      id="login-fullscreen-canvas"
      className="portrait-single-screen relative min-h-screen text-white flex flex-col justify-between overflow-x-hidden bg-slate-950 font-sans"
    >
      {/* LIVE WELCOME MEDIA BACKDROP + MEASURED CONTRAST SCRIM */}
      <div className="absolute inset-0 z-0 select-none overflow-hidden bg-slate-950">
        {isYoutube ? (
          <div className="absolute inset-0 pointer-events-none scale-110">
            <iframe
              src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${ytId}&showinfo=0&rel=0&iv_load_policy=3&enablejsapi=1`}
              className="w-full h-full object-cover opacity-100"
              frameBorder="0"
              allow="autoplay; encrypted-media"
              title="OPTIMUS Background Stream"
            />
          </div>
        ) : isRawVideo ? (
          <video
            ref={(el) => {
              if (el) {
                el.defaultMuted = true;
                el.muted = muted;
                if (el.paused) {
                  el.play().catch(() => {});
                }
              }
            }}
            src={settings.video_url}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="w-full h-full object-cover opacity-100"
          />
        ) : isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={settings.image_url}
            alt="Latar Belakang RSUD Al-Mulk"
            className="w-full h-full object-cover opacity-100"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#06241d] via-[#0c352a] to-[#081a24]" />
        )}

        {/* Measured Scrim Overlay ensuring WCAG AA legibility on all media luminance frames */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-slate-950/78 via-slate-950/62 to-emerald-950/82 backdrop-blur-[3px]"
          aria-hidden="true"
        />
      </div>

      {/* TOP HEADER BAR */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative z-10 shrink-0 w-full px-4 py-3 sm:px-6 sm:py-4 lg:px-12 lg:py-5 flex justify-between items-center gap-3 sm:gap-4"
      >
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="h-9 w-9 sm:h-10 sm:w-10 bg-white border border-emerald-500/15 rounded-xl flex items-center justify-center overflow-hidden shadow-lg p-0.5 shrink-0">
            {hospitalLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={hospitalLogo}
                alt="Logo RS"
                className="h-full w-full object-contain"
              />
            ) : (
              <Hospital className="text-emerald-600 h-5 w-5 sm:h-6 sm:w-6" />
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-extrabold text-[13px] sm:text-sm tracking-tight text-white leading-tight truncate drop-shadow-sm">
              UOBK RSUD AL-MULK
            </span>
            <span className="text-[11px] sm:text-[12px] font-bold leading-none mt-1 text-[#2dd96e] drop-shadow-sm">
              Kota Sukabumi
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          {mounted && (
            <div className="hidden md:flex flex-col text-right drop-shadow-sm">
              <span className="text-xs font-semibold text-white/95">
                {getDayText(currentTime)}
              </span>
              <span className="text-[11px] font-mono tabular-nums text-emerald-200/90 font-bold mt-0.5">
                {formatWIB(currentTime)}
              </span>
            </div>
          )}

          {isRawVideo && (
            <button
              type="button"
              onClick={() => setMuted(!muted)}
              className="p-2.5 border border-white/20 bg-white/10 backdrop-blur-md rounded-xl hover:bg-white/20 text-white transition-colors cursor-pointer"
              title={muted ? "Nyalakan Audio" : "Bisukan Audio"}
              aria-label={muted ? "Nyalakan Audio" : "Bisukan Audio"}
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          )}

          <Link
            href="/"
            data-testid="login-back-home-btn"
            aria-label="Kembali ke Halaman Awal"
            title="Halaman Awal"
            className="inline-flex items-center justify-center p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md text-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <ArrowLeft size={16} />
          </Link>
        </div>
      </motion.header>

      {/* CENTER ROLE SELECTION CANVAS */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 py-1 sm:px-6 sm:py-4 lg:py-10 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="w-full space-y-3 sm:space-y-6 lg:space-y-12"
        >
          {/* Title Header */}
          <div className="text-center space-y-1 sm:space-y-2 max-w-2xl mx-auto">
            <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-emerald-200/95">
              Portal Akses Sistem Pelaporan Mutu · OPTIMUS
            </p>
            <h1 className="text-[24px] sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white text-balance drop-shadow-sm leading-tight">
              Pilih Akses Masuk
            </h1>
          </div>

          {/* 2 GLASSMORPHISM 3D POP-UP BANNER CARDS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-9 items-stretch pt-2 sm:pt-4 lg:pt-8">
            {/* CARD 1: TIM MUTU (WITH PASSWORD ON CLICK) */}
            <div
              data-testid="login-card-tim-mutu"
              onClick={() => {
                if (selectedCard !== "TIM_MUTU") {
                  handleSelectTimMutuCard();
                }
              }}
              role={selectedCard === "TIM_MUTU" ? undefined : "button"}
              tabIndex={selectedCard === "TIM_MUTU" ? undefined : 0}
              onKeyDown={(e) => {
                if (
                  selectedCard !== "TIM_MUTU" &&
                  (e.key === "Enter" || e.key === " ")
                ) {
                  e.preventDefault();
                  handleSelectTimMutuCard();
                }
              }}
              className="group relative pt-4 sm:pt-6 lg:pt-8 select-none flex flex-col justify-end"
            >
              {/* Glass Card Main Surface (overflow-hidden clips internal glows while character breaks out on top) */}
              <div
                className={`relative w-full min-h-[146px] sm:min-h-[184px] lg:min-h-[224px] rounded-[24px] sm:rounded-[30px] overflow-hidden backdrop-blur-2xl transition-all duration-300 flex items-center ${
                  selectedCard === "TIM_MUTU"
                    ? "bg-gradient-to-br from-emerald-500/28 via-white/[0.16] to-emerald-950/45 border border-emerald-300/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_24px_54px_rgba(4,47,36,0.65)]"
                    : "bg-gradient-to-br from-white/[0.17] via-white/[0.11] to-emerald-950/35 hover:from-emerald-500/24 hover:via-white/[0.16] hover:to-emerald-950/45 border border-white/30 hover:border-emerald-300/75 shadow-[inset_0_1px_1px_rgba(255,255,255,0.42),0_18px_44px_rgba(0,0,0,0.42)] cursor-pointer group-hover:-translate-y-1"
                }`}
              >
                {/* Top Specular Edge Highlight */}
                <div
                  className="absolute top-0 left-8 right-8 h-[1.5px] bg-gradient-to-r from-transparent via-white/85 to-transparent pointer-events-none"
                  aria-hidden="true"
                />

                {/* Bottom Emerald Glow Bar */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 opacity-85 group-hover:opacity-100 transition-opacity duration-300"
                  aria-hidden="true"
                />

                {/* Ambient Radial Spotlight Behind Left 3D Character */}
                <div
                  className="absolute -left-8 -bottom-8 w-44 sm:w-52 h-44 sm:h-52 rounded-full bg-emerald-400/25 blur-2xl pointer-events-none transition-opacity duration-300 group-hover:opacity-100"
                  aria-hidden="true"
                />

                {/* Left Spacer for 3D Pop-Out Character */}
                <div
                  className="w-[132px] sm:w-[176px] lg:w-[214px] shrink-0"
                  aria-hidden="true"
                />

                {/* Right Content Area: Strictly Title "Tim Mutu" + Password Box When Expanded */}
                <div className="relative z-20 flex-1 pr-4 sm:pr-7 py-3.5 sm:py-5 lg:py-6 flex flex-col justify-center min-w-0">
                  <div className="flex items-center justify-between gap-2.5 sm:gap-3">
                    <h2 className="text-[20px] sm:text-[26px] xl:text-[32px] font-black text-white tracking-tight leading-none whitespace-nowrap drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
                      Tim Mutu
                    </h2>
                    {selectedCard !== "TIM_MUTU" && (
                      <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl bg-emerald-500/30 group-hover:bg-emerald-500 border border-emerald-300/50 flex items-center justify-center text-white shadow-lg transition-all duration-200 group-hover:translate-x-1 shrink-0">
                        <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                      </span>
                    )}
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    {selectedCard === "TIM_MUTU" && (
                      <motion.form
                        key="tim-mutu-password-form"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        onSubmit={handleTimMutuSubmit}
                        className="mt-2.5 sm:mt-4 space-y-2 sm:space-y-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="relative">
                          <input
                            ref={passwordInputRef}
                            id="tim-mutu-password"
                            data-testid="tim-mutu-password-input"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (errorMsg) setErrorMsg("");
                            }}
                            placeholder="Password..."
                            aria-label="Kata Sandi Tim Mutu"
                            autoComplete="current-password"
                            className="w-full h-9 sm:h-11 pl-3 pr-9 sm:pl-3.5 sm:pr-10 rounded-xl bg-slate-950/65 border border-white/30 text-xs sm:text-sm font-semibold text-white placeholder:text-slate-300/70 outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-400/35 transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword
                                ? "Sembunyikan kata sandi"
                                : "Lihat kata sandi"
                            }
                            className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            {showPassword ? (
                              <EyeOff className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            ) : (
                              <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            )}
                          </button>
                        </div>

                        {errorMsg && (
                          <div
                            role="alert"
                            data-testid="tim-mutu-error-msg"
                            className="flex items-start gap-2 rounded-xl bg-red-950/80 border border-red-400/55 px-2.5 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-semibold text-red-100"
                          >
                            <AlertCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-300 shrink-0 mt-0.5" />
                            <span>{errorMsg}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          data-testid="tim-mutu-submit-btn"
                          disabled={submittingRole !== null}
                          className="w-full h-9 sm:h-10 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 disabled:opacity-60 border border-emerald-300/60 text-white text-xs sm:text-sm font-extrabold shadow-[0_8px_20px_rgba(16,185,129,0.45)] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                        >
                          {submittingRole === "TIM_MUTU" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              <span>Masuk</span>
                              <ArrowRight className="h-4 w-4" />
                            </>
                          )}
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* 3D Out-of-Bounds Pop-Out Character on Left Side (Breaks Above Top Card Edge like Dashboard Banner) */}
              <div
                className={`absolute bottom-0 left-1.5 sm:left-3 z-30 pointer-events-none select-none transition-transform duration-300 ease-out ${
                  selectedCard === "TIM_MUTU"
                    ? "scale-[1.03] -translate-y-1"
                    : "group-hover:-translate-y-2 group-hover:scale-[1.04]"
                }`}
              >
                {/* Ground contact shadow */}
                <div
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 w-24 sm:w-32 lg:w-36 h-3 rounded-full bg-black/45 blur-md"
                  aria-hidden="true"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/uploads/login_tim_mutu_popout.png?v=1"
                  alt="Tim Mutu"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="relative z-10 h-[162px] sm:h-[214px] lg:h-[266px] w-auto object-contain object-bottom origin-bottom drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)] select-none"
                />
              </div>
            </div>

            {/* CARD 2: PIC DATA MUTU (DIRECT ENTRY ON CLICK, NO PASSWORD) */}
            <div
              data-testid="login-card-pic-mutu"
              role="button"
              tabIndex={0}
              onClick={() => void handlePicDirectEnter()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  void handlePicDirectEnter();
                }
              }}
              className="group relative pt-4 sm:pt-6 lg:pt-8 select-none flex flex-col justify-end cursor-pointer focus-visible:outline-none"
            >
              {/* Glass Card Main Surface */}
              <div className="relative w-full min-h-[146px] sm:min-h-[184px] lg:min-h-[224px] rounded-[24px] sm:rounded-[30px] overflow-hidden backdrop-blur-2xl bg-gradient-to-br from-white/[0.17] via-white/[0.11] to-sky-950/35 hover:from-sky-500/24 hover:via-white/[0.16] hover:to-sky-950/45 border border-white/30 hover:border-sky-300/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.42),0_18px_44px_rgba(0,0,0,0.42)] transition-all duration-300 flex items-center group-hover:-translate-y-1 group-focus-visible:ring-2 group-focus-visible:ring-sky-300">
                {/* Top Specular Edge Highlight */}
                <div
                  className="absolute top-0 left-8 right-8 h-[1.5px] bg-gradient-to-r from-transparent via-white/85 to-transparent pointer-events-none"
                  aria-hidden="true"
                />

                {/* Bottom Sky/Teal Glow Bar */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 opacity-85 group-hover:opacity-100 transition-opacity duration-300"
                  aria-hidden="true"
                />

                {/* Ambient Radial Spotlight Behind Left 3D Character */}
                <div
                  className="absolute -left-8 -bottom-8 w-44 sm:w-52 h-44 sm:h-52 rounded-full bg-sky-400/25 blur-2xl pointer-events-none transition-opacity duration-300 group-hover:opacity-100"
                  aria-hidden="true"
                />

                {/* Left Spacer for 3D Pop-Out Character */}
                <div
                  className="w-[132px] sm:w-[176px] lg:w-[214px] shrink-0"
                  aria-hidden="true"
                />

                {/* Right Content Area: Strictly Title "PIC Data Mutu" */}
                <div className="relative z-20 flex-1 pr-4 sm:pr-7 py-3.5 sm:py-5 lg:py-6 flex items-center justify-between gap-2.5 sm:gap-3 min-w-0">
                  <h2 className="text-[20px] sm:text-[26px] xl:text-[32px] font-black text-white tracking-tight leading-none whitespace-nowrap drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
                    PIC Data Mutu
                  </h2>

                  <span
                    data-testid="pic-mutu-enter-btn"
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl bg-sky-500/30 group-hover:bg-sky-500 border border-sky-300/50 flex items-center justify-center text-white shadow-lg transition-all duration-200 group-hover:translate-x-1 shrink-0"
                  >
                    {submittingRole === "PIC_DATA_MUTU" ? (
                      <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                    ) : (
                      <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                    )}
                  </span>
                </div>
              </div>

              {/* 3D Out-of-Bounds Pop-Out Character on Left Side (Breaks Above Top Card Edge like Dashboard Banner) */}
              <div className="absolute bottom-0 left-1.5 sm:left-3 z-30 pointer-events-none select-none transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:scale-[1.04]">
                {/* Ground contact shadow */}
                <div
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 w-24 sm:w-32 lg:w-36 h-3 rounded-full bg-black/45 blur-md"
                  aria-hidden="true"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/uploads/login_pic_mutu_popout.png?v=1"
                  alt="PIC Data Mutu"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="relative z-10 h-[162px] sm:h-[214px] lg:h-[266px] w-auto object-contain object-bottom origin-bottom drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)] select-none"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* BOTTOM FOOTER WITH OPTIMUS GLASS BADGE */}
      <footer className="relative z-10 shrink-0 w-full px-4 sm:px-6 lg:px-12 pb-3 sm:pb-5 lg:pb-8 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4">
        <p className="text-[11px] sm:text-xs text-slate-200/75 text-center sm:text-left leading-snug">
          UOBK RSUD Al-Mulk Kota Sukabumi · Sistem Pelaporan Mutu Terintegrasi
        </p>

        <div className="relative overflow-hidden flex items-center bg-gradient-to-b from-white/25 via-white/15 to-white/10 backdrop-blur-xl border border-white/35 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.65),0_10px_28px_0_rgba(0,0,0,0.22)] select-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/optimus_header_logo.png?v=3"
            alt="OPTIMUS - Optimalisasi Sistem Pelaporan Mutu Rumah Sakit"
            className="h-7 sm:h-9 lg:h-10 w-auto object-contain relative z-10"
          />
        </div>
      </footer>
    </div>
  );
}
