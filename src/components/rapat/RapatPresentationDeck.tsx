import React, { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Minimize2,
  Loader2,
  Calendar,
  Presentation,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  PresentationDeckPayload,
  PresentationIndicatorRow,
} from "./rapatPresentationBuilder";

const MONTH_OPTIONS = [
  { value: "0", label: "Januari" },
  { value: "1", label: "Februari" },
  { value: "2", label: "Maret" },
  { value: "3", label: "April" },
  { value: "4", label: "Mei" },
  { value: "5", label: "Juni" },
  { value: "6", label: "Juli" },
  { value: "7", label: "Agustus" },
  { value: "8", label: "September" },
  { value: "9", label: "Oktober" },
  { value: "10", label: "November" },
  { value: "11", label: "Desember" },
];

export interface RapatPresentationPeriodFilter {
  periode: string;
  bulan: string;
  triwulan: string;
  semester: string;
  tahun: string;
}

interface RapatPresentationDeckProps {
  deck: PresentationDeckPayload;
  periodFilter: RapatPresentationPeriodFilter;
  onChangePeriodFilter: (next: RapatPresentationPeriodFilter) => void;
  isSyncingData?: boolean;
}

function StatusText({ status }: { status: PresentationIndicatorRow["status"] }) {
  if (status === "Tercapai") {
    return <span className="font-bold text-emerald-700">Tercapai</span>;
  }
  if (status === "Belum Tercapai") {
    return <span className="font-bold text-rose-700">Belum Tercapai</span>;
  }
  return <span className="font-medium text-slate-400">Belum Input</span>;
}

function SlideFrame({
  deck,
  slideIdx,
  title,
  subtitle,
  children,
}: {
  deck: PresentationDeckPayload;
  slideIdx: number;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full h-full bg-white flex flex-col justify-between relative overflow-hidden select-none">
      {/* Top Emerald Accent Strip */}
      <div className="h-1.5 w-full bg-[#0F8A6B] shrink-0" />

      {/* Slide Header */}
      <div className="px-6 sm:px-8 pt-3.5 pb-2.5 border-b border-slate-200 flex items-start justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <h3 className="text-base sm:text-xl font-extrabold text-[#064E3B] leading-tight truncate">
            {title}
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
            {subtitle}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] sm:text-[11px] font-extrabold text-[#0F8A6B] tracking-wide">
            {deck.meta.hospitalName}
          </p>
          <p className="text-[10px] text-slate-400">{deck.meta.periodTitle}</p>
        </div>
      </div>

      {/* Main Slide Body */}
      <div className="flex-1 px-6 sm:px-8 py-3.5 overflow-hidden">{children}</div>

      {/* Footer */}
      <div className="px-6 sm:px-8 py-2 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 shrink-0 bg-slate-50/70">
        <span className="truncate">
          Komite Mutu {deck.meta.hospitalName} · {deck.meta.periodTitle} ({deck.meta.periodRange})
        </span>
        <span className="font-bold text-[#0F8A6B] tabular-nums shrink-0">
          Slide {slideIdx + 1} / {deck.slides.length}
        </span>
      </div>
    </div>
  );
}

function IndicatorMiniTable({ rows }: { rows: PresentationIndicatorRow[] }) {
  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <table className="w-full border-collapse text-[10px] sm:text-[11px]">
        <thead>
          <tr className="bg-[#064E3B] text-white font-bold">
            <th className="py-1.5 px-2 text-center w-14">Kode</th>
            <th className="py-1.5 px-2 text-left">Indikator Mutu</th>
            <th className="py-1.5 px-2 text-center w-16">Target</th>
            <th className="py-1.5 px-2 text-center w-20">Capaian</th>
            <th className="py-1.5 px-2 text-center w-24">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={`${r.code}-${i}`}
              className={i % 2 === 0 ? "bg-white" : "bg-slate-50/80"}
            >
              <td className="py-1.5 px-2 text-center font-bold text-slate-800 border-t border-slate-100">
                {r.code}
              </td>
              <td className="py-1.5 px-2 text-left text-slate-800 border-t border-slate-100 leading-snug">
                {r.title}
              </td>
              <td className="py-1.5 px-2 text-center text-slate-600 tabular-nums border-t border-slate-100">
                {r.target}
              </td>
              <td className="py-1.5 px-2 text-center font-extrabold text-slate-900 tabular-nums border-t border-slate-100">
                {r.capaianText}
              </td>
              <td className="py-1.5 px-2 text-center border-t border-slate-100">
                <StatusText status={r.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HorizontalComparisonBars({
  title,
  rows,
}: {
  title: string;
  rows: PresentationIndicatorRow[];
}) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col justify-between h-full">
      <p className="text-[11px] font-extrabold text-[#064E3B] mb-2">{title}</p>
      <div className="space-y-2 flex-1 flex flex-col justify-center">
        {rows.map((row) => {
          const val = Math.max(0, Math.min(100, row.capaianNum ?? 0));
          const target = Math.max(0, Math.min(100, row.targetNum));
          const barColor =
            row.status === "Tercapai"
              ? "bg-[#10A37F]"
              : row.status === "Belum Tercapai"
                ? "bg-rose-500"
                : "bg-slate-300";
          return (
            <div key={row.code} className="space-y-0.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-slate-700">{row.code}</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {row.capaianText}{" "}
                  <span className="text-slate-400 font-normal">/ {row.target}</span>
                </span>
              </div>
              <div className="relative h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${val}%` }}
                />
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-slate-700/70"
                  style={{ left: `${target}%` }}
                  title={`Target ${row.target}`}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-end gap-3 pt-2 mt-1 border-t border-slate-200 text-[9px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2 rounded-xs bg-[#10A37F] inline-block" /> Tercapai
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2 rounded-xs bg-rose-500 inline-block" /> Belum
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-0.5 h-2.5 bg-slate-700 inline-block" /> Garis Target
        </span>
      </div>
    </div>
  );
}

export default function RapatPresentationDeck({
  deck,
  periodFilter,
  onChangePeriodFilter,
  isSyncingData = false,
}: RapatPresentationDeckProps) {
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const totalSlides = deck.slides.length;
  const currentSlideMeta = deck.slides[activeSlideIdx] || deck.slides[0];

  const goPrev = useCallback(() => {
    setActiveSlideIdx((idx) => Math.max(0, idx - 1));
  }, []);

  const goNext = useCallback(() => {
    setActiveSlideIdx((idx) => Math.min(totalSlides - 1, idx + 1));
  }, [totalSlides]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, isFullscreen]);

  const handleDownloadPptx = async () => {
    setIsExporting(true);
    setExportStatus(null);
    try {
      const response = await fetch("/api/rapat/export-pptx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deck }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = deck.meta.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setExportStatus({
        type: "ok",
        text: `File PowerPoint "${deck.meta.fileName}" berhasil diunduh.`,
      });
      window.setTimeout(() => setExportStatus(null), 5000);
    } catch (err) {
      console.error("Download PPTX failed:", err);
      setExportStatus({
        type: "err",
        text: "Gagal mengunduh PowerPoint (.pptx). Silakan coba kembali.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const renderSlideCanvas = () => {
    switch (activeSlideIdx) {
      case 0:
        // SLIDE 1: EXECUTIVE COVER
        return (
          <div className="w-full h-full bg-[#064E3B] text-white grid grid-cols-12 relative overflow-hidden select-none">
            <div className="col-span-8 p-7 sm:p-10 flex flex-col justify-between z-10">
              <div className="space-y-1">
                <p className="text-[11px] sm:text-xs font-bold tracking-widest text-emerald-200 uppercase">
                  {deck.meta.hospitalSubtitle}
                </p>
                <p className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  {deck.meta.hospitalName}
                </p>
              </div>

              <div className="space-y-3 my-auto py-4">
                <h2 className="text-xl sm:text-3xl font-extrabold leading-tight text-white max-w-2xl">
                  {deck.meta.meetingTitle}
                </h2>
                <p className="text-xs sm:text-sm font-extrabold text-emerald-300 tracking-wide uppercase">
                  PERIODE EVALUASI: {deck.meta.periodBanner}
                </p>
              </div>

              <div className="text-xs text-emerald-100/90 space-y-0.5">
                <p className="font-semibold">
                  {deck.meta.meetingDateFormatted} · {deck.meta.meetingTime}
                </p>
                <p>{deck.meta.meetingLocation}</p>
              </div>
            </div>

            <div className="col-span-4 bg-[#0F8A6B] p-5 sm:p-7 flex items-center justify-center">
              <div className="bg-white text-slate-900 rounded-xl p-4 sm:p-5 w-full shadow-lg space-y-3">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0F8A6B] border-b border-slate-100 pb-2">
                  Identitas Paparan
                </p>
                <div className="space-y-2.5 text-[11px]">
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold">Kategori Rapat</p>
                    <p className="font-bold text-slate-900">{deck.meta.meetingCategory}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold">Direktur Rumah Sakit</p>
                    <p className="font-bold text-slate-900 leading-snug">{deck.meta.direkturNama}</p>
                    <p className="text-[10px] text-slate-500 tabular-nums">
                      NIP. {deck.meta.direkturNip}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold">Pimpinan Pertemuan</p>
                    <p className="font-bold text-slate-900">{deck.meta.pimpinanNama}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold">Notulis</p>
                    <p className="font-bold text-slate-900">{deck.meta.notulisNama}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 1:
        // SLIDE 2: EXECUTIVE SUMMARY & AGENDA
        return (
          <SlideFrame
            deck={deck}
            slideIdx={1}
            title={deck.slides[1].title}
            subtitle={deck.slides[1].subtitle}
          >
            <div className="h-full flex flex-col gap-3.5">
              <div className="grid grid-cols-4 gap-3 shrink-0">
                {deck.executiveKpis.map((kpi) => {
                  const accentText =
                    kpi.tone === "emerald"
                      ? "text-[#0F8A6B]"
                      : kpi.tone === "blue"
                        ? "text-blue-700"
                        : kpi.tone === "rose"
                          ? "text-rose-700"
                          : "text-amber-700";
                  const topBar =
                    kpi.tone === "emerald"
                      ? "bg-[#0F8A6B]"
                      : kpi.tone === "blue"
                        ? "bg-blue-600"
                        : kpi.tone === "rose"
                          ? "bg-rose-600"
                          : "bg-amber-600";
                  return (
                    <div
                      key={kpi.label}
                      className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                    >
                      <div className={`h-1.5 w-full ${topBar}`} />
                      <div className="p-3 space-y-1">
                        <p className="text-[10px] font-bold text-slate-600 leading-tight">
                          {kpi.label}
                        </p>
                        <p className={`text-2xl sm:text-3xl font-black tabular-nums ${accentText}`}>
                          {kpi.valueText}
                        </p>
                        <p className="text-[10px] text-slate-500 leading-snug">
                          {kpi.sublabel}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-12 gap-3.5 flex-1 min-h-0">
                <div className="col-span-5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4 flex flex-col">
                  <h4 className="text-xs font-extrabold text-[#064E3B] mb-2">
                    Susunan Acara Rapat
                  </h4>
                  <ol className="list-decimal pl-4 space-y-1.5 text-[11px] text-slate-800 leading-snug">
                    {deck.agendaItems.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ol>
                </div>

                <div className="col-span-7 bg-white border border-slate-200 rounded-xl p-4 flex flex-col">
                  <h4 className="text-xs font-extrabold text-[#064E3B] mb-2">
                    Sorotan Capaian Periode {deck.meta.periodTitle}
                  </h4>
                  <ul className="list-disc pl-4 space-y-2 text-[11px] text-slate-700 leading-snug">
                    {deck.executiveHighlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </SlideFrame>
        );

      case 2:
        // SLIDE 3: INM 1-7
        return (
          <SlideFrame
            deck={deck}
            slideIdx={2}
            title={deck.slides[2].title}
            subtitle={deck.slides[2].subtitle}
          >
            <div className="grid grid-cols-12 gap-4 h-full items-stretch">
              <div className="col-span-8">
                <IndicatorMiniTable rows={deck.inmPart1} />
              </div>
              <div className="col-span-4">
                <HorizontalComparisonBars
                  title="Capaian vs Target (INM 1–7)"
                  rows={deck.inmPart1}
                />
              </div>
            </div>
          </SlideFrame>
        );

      case 3:
        // SLIDE 4: INM 8-13
        return (
          <SlideFrame
            deck={deck}
            slideIdx={3}
            title={deck.slides[3].title}
            subtitle={deck.slides[3].subtitle}
          >
            <div className="grid grid-cols-12 gap-4 h-full items-stretch">
              <div className="col-span-8">
                <IndicatorMiniTable rows={deck.inmPart2} />
              </div>
              <div className="col-span-4 flex flex-col gap-3">
                <div className="flex-1">
                  <HorizontalComparisonBars
                    title="Capaian vs Target (INM 8–13)"
                    rows={deck.inmPart2}
                  />
                </div>
                <div
                  className={`rounded-xl border p-3 ${
                    deck.inmSummary.unmetTitles.length > 0
                      ? "bg-amber-50 border-amber-200"
                      : "bg-emerald-50 border-emerald-200"
                  }`}
                >
                  <p className="text-[11px] font-extrabold text-slate-900 mb-1">
                    Fokus Evaluasi INM
                  </p>
                  {deck.inmSummary.unmetTitles.length > 0 ? (
                    <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-slate-800">
                      {deck.inmSummary.unmetTitles.slice(0, 3).map((t, i) => (
                        <li key={i} className="line-clamp-1">
                          {t}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[10px] text-emerald-900">
                      Seluruh {deck.inmSummary.measured} INM terukur mencapai target ({deck.inmSummary.pctText}).
                    </p>
                  )}
                </div>
              </div>
            </div>
          </SlideFrame>
        );

      case 4:
        // SLIDE 5: IMP-RS & SKP 1-6
        return (
          <SlideFrame
            deck={deck}
            slideIdx={4}
            title={deck.slides[4].title}
            subtitle={deck.slides[4].subtitle}
          >
            <IndicatorMiniTable rows={deck.impRsRows.slice(0, 9)} />
          </SlideFrame>
        );

      case 5:
        // SLIDE 6: IMP-UNIT
        return (
          <SlideFrame
            deck={deck}
            slideIdx={5}
            title={deck.slides[5].title}
            subtitle={deck.slides[5].subtitle}
          >
            <div className="h-full flex flex-col gap-3">
              <div className="grid grid-cols-4 gap-3 shrink-0">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <p className="text-[10px] font-bold text-slate-500">Total IMP-Unit</p>
                  <p className="text-xl font-black text-[#064E3B] tabular-nums">
                    {deck.impUnitSummary.total}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <p className="text-[10px] font-bold text-slate-500">Tercapai Target</p>
                  <p className="text-xl font-black text-[#0F8A6B] tabular-nums">
                    {deck.impUnitSummary.met}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <p className="text-[10px] font-bold text-slate-500">Perlu Pembinaan</p>
                  <p className="text-xl font-black text-rose-700 tabular-nums">
                    {deck.impUnitSummary.unmet}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <p className="text-[10px] font-bold text-slate-500">Persentase Tercapai</p>
                  <p className="text-xl font-black text-blue-700 tabular-nums">
                    {deck.impUnitSummary.pctText}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 flex-1 min-h-0">
                <div>
                  <p className="text-[11px] font-extrabold text-rose-700 mb-1.5">
                    Indikator Unit Prioritas Perbaikan
                  </p>
                  {deck.impUnitSummary.priorityRows.length > 0 ? (
                    <IndicatorMiniTable rows={deck.impUnitSummary.priorityRows} />
                  ) : (
                    <div className="border border-emerald-200 bg-emerald-50/70 rounded-lg p-4 text-xs text-emerald-900">
                      Tidak ada indikator IMP-Unit di bawah target pada periode terpilih.
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-[11px] font-extrabold text-[#0F8A6B] mb-1.5">
                    Indikator Unit Mencapai Target
                  </p>
                  {deck.impUnitSummary.topMetRows.length > 0 ? (
                    <IndicatorMiniTable rows={deck.impUnitSummary.topMetRows} />
                  ) : (
                    <div className="border border-slate-200 bg-slate-50 rounded-lg p-4 text-xs text-slate-600">
                      Belum ada data IMP-Unit terukur pada periode ini.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </SlideFrame>
        );

      case 6:
        // SLIDE 7: PPI & HAIs
        return (
          <SlideFrame
            deck={deck}
            slideIdx={6}
            title={deck.slides[6].title}
            subtitle={deck.slides[6].subtitle}
          >
            <div className="h-full flex flex-col gap-3.5">
              <div className="grid grid-cols-3 gap-3 shrink-0">
                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3">
                  <p className="text-[10px] font-bold text-[#064E3B]">
                    Kepatuhan Kebersihan Tangan
                  </p>
                  <p className="text-2xl font-black text-[#0F8A6B] tabular-nums mt-0.5">
                    {deck.ppiSummary.hhCurrText}
                  </p>
                  <p className="text-[10px] text-slate-600">
                    Target ≥ 85% · Sebelumnya: {deck.ppiSummary.hhPrevText}
                  </p>
                </div>
                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3">
                  <p className="text-[10px] font-bold text-[#064E3B]">
                    Kepatuhan Penggunaan APD
                  </p>
                  <p className="text-2xl font-black text-[#0F8A6B] tabular-nums mt-0.5">
                    {deck.ppiSummary.apdCurrText}
                  </p>
                  <p className="text-[10px] text-slate-600">
                    Target 100% · Sebelumnya: {deck.ppiSummary.apdPrevText}
                  </p>
                </div>
                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3">
                  <p className="text-[10px] font-bold text-[#064E3B]">
                    Hand Hygiene Dokter / DPJP
                  </p>
                  <p className="text-2xl font-black text-[#0F8A6B] tabular-nums mt-0.5">
                    {deck.ppiSummary.hhDokterText}
                  </p>
                  <p className="text-[10px] text-slate-600">SKP 5 · Pencegahan Infeksi</p>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-3.5 flex-1 min-h-0">
                <div className="col-span-8">
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-[#064E3B] text-white font-bold">
                          <th className="py-2 px-3 text-left">Jenis Infeksi HAIs</th>
                          <th className="py-2 px-2 text-center">Standar</th>
                          <th className="py-2 px-2 text-center">Periode Lalu</th>
                          <th className="py-2 px-2 text-center">Rata-rata Periode Ini</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deck.ppiSummary.haisRows.map((h, i) => (
                          <tr
                            key={h.nama}
                            className={i % 2 === 0 ? "bg-white" : "bg-slate-50/80"}
                          >
                            <td className="py-2 px-3 font-bold text-slate-900 border-t border-slate-100">
                              {h.nama}
                            </td>
                            <td className="py-2 px-2 text-center text-slate-600 tabular-nums border-t border-slate-100">
                              {h.standar}
                            </td>
                            <td className="py-2 px-2 text-center text-slate-600 tabular-nums border-t border-slate-100">
                              {h.prevVal}
                            </td>
                            <td className="py-2 px-2 text-center font-extrabold text-[#0F8A6B] tabular-nums border-t border-slate-100">
                              {h.avg}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <p className="text-xs font-extrabold text-[#064E3B] mb-1.5">
                    Catatan Analisis PPI
                  </p>
                  <p className="text-[11px] text-slate-700 leading-relaxed line-clamp-8">
                    {deck.ppiSummary.analisaSingkat ||
                      "Surveilans angka HAIs dipantau berkala oleh IPCN dan Tim PPI."}
                  </p>
                </div>
              </div>
            </div>
          </SlideFrame>
        );

      case 7:
        // SLIDE 8: SPM, CLINICAL PATHWAY & RAWAT INAP
        return (
          <SlideFrame
            deck={deck}
            slideIdx={7}
            title={deck.slides[7].title}
            subtitle={deck.slides[7].subtitle}
          >
            <div className="grid grid-cols-12 gap-4 h-full">
              <div className="col-span-7 flex flex-col gap-3">
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-[#064E3B] text-white font-bold">
                        <th className="py-2 px-3 text-left">Kelompok Bidang SPM</th>
                        <th className="py-2 px-2 text-center">Total</th>
                        <th className="py-2 px-2 text-center">Terukur</th>
                        <th className="py-2 px-2 text-center">Tercapai</th>
                        <th className="py-2 px-2 text-center">Capaian</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deck.spmClusters.map((c, i) => (
                        <tr
                          key={c.domainTitle}
                          className={i % 2 === 0 ? "bg-white" : "bg-slate-50/80"}
                        >
                          <td className="py-2 px-3 font-bold text-slate-900 border-t border-slate-100">
                            {c.domainTitle}
                          </td>
                          <td className="py-2 px-2 text-center tabular-nums border-t border-slate-100">
                            {c.total}
                          </td>
                          <td className="py-2 px-2 text-center tabular-nums border-t border-slate-100">
                            {c.measured}
                          </td>
                          <td className="py-2 px-2 text-center font-bold text-[#0F8A6B] tabular-nums border-t border-slate-100">
                            {c.met}
                          </td>
                          <td className="py-2 px-2 text-center font-extrabold text-[#064E3B] bg-emerald-50/70 tabular-nums border-t border-slate-100">
                            {c.pctText}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex-1 bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 space-y-1.5">
                  <p className="text-xs font-extrabold text-[#064E3B]">
                    Evaluasi Panduan Praktik Klinik (PPK) / Clinical Pathway (CP)
                  </p>
                  <p className="text-sm font-black text-[#0F8A6B] tabular-nums">
                    Capaian: {deck.cpAndRanap.cpAvgText} · Standar: {deck.cpAndRanap.cpTargetText} ·{" "}
                    <StatusText status={deck.cpAndRanap.cpStatus} />
                  </p>
                  <p className="text-[11px] text-slate-700 leading-snug">
                    {deck.spmSummary.unmetTitles.length > 0
                      ? `Percepatan tindak lanjut SPM: ${deck.spmSummary.unmetTitles.slice(0, 3).join("; ")}.`
                      : "Seluruh indikator SPM yang telah terinput pada periode ini berada dalam koridor standar."}
                  </p>
                </div>
              </div>

              <div className="col-span-5 flex flex-col">
                <p className="text-xs font-extrabold text-[#064E3B] mb-2">
                  Indikator Efisiensi Rawat Inap
                </p>
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-[#064E3B] text-white font-bold">
                        <th className="py-2 px-2.5 text-left">Indikator</th>
                        <th className="py-2 px-2 text-center">Standar</th>
                        <th className="py-2 px-2 text-center">Capaian</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deck.cpAndRanap.ranapHighlights.map((r, i) => (
                        <tr
                          key={r.label}
                          className={i % 2 === 0 ? "bg-white" : "bg-slate-50/80"}
                        >
                          <td className="py-2 px-2.5 font-bold text-slate-900 border-t border-slate-100">
                            {r.label}
                          </td>
                          <td className="py-2 px-2 text-center text-slate-600 tabular-nums border-t border-slate-100">
                            {r.standar}
                          </td>
                          <td className="py-2 px-2 text-center font-extrabold text-[#0F8A6B] tabular-nums border-t border-slate-100">
                            {r.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </SlideFrame>
        );

      case 8:
        // SLIDE 9: IKP, BUDAYA & MANAJEMEN RISIKO
        return (
          <SlideFrame
            deck={deck}
            slideIdx={8}
            title={deck.slides[8].title}
            subtitle={deck.slides[8].subtitle}
          >
            <div className="grid grid-cols-12 gap-4 h-full">
              <div className="col-span-5 flex flex-col gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex-1 flex flex-col justify-between">
                  <p className="text-xs font-extrabold text-[#064E3B]">
                    Distribusi Laporan IKP (Total: {deck.safetyAndRisk.ikpTotal})
                  </p>
                  <div className="grid grid-cols-5 gap-2 items-end h-32 pt-3">
                    {deck.safetyAndRisk.ikpCounts.map((c) => {
                      const maxVal = Math.max(
                        1,
                        ...deck.safetyAndRisk.ikpCounts.map((x) => x.jumlah),
                      );
                      const pct = Math.max(8, Math.round((c.jumlah / maxVal) * 100));
                      return (
                        <div
                          key={c.jenis}
                          className="flex flex-col items-center justify-end h-full gap-1"
                        >
                          <span className="text-[11px] font-black text-slate-800 tabular-nums">
                            {c.jumlah}
                          </span>
                          <div
                            className={`w-full rounded-t-md ${
                              c.jenis === "Sentinel"
                                ? "bg-rose-600"
                                : c.jenis === "KTD"
                                  ? "bg-amber-500"
                                  : "bg-[#10A37F]"
                            }`}
                            style={{ height: `${c.jumlah === 0 ? 6 : pct}%` }}
                          />
                          <span className="text-[10px] font-bold text-slate-600">
                            {c.jenis}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 space-y-1">
                  <p className="text-[10px] font-extrabold text-[#064E3B] uppercase">
                    Survei Budaya Keselamatan Pasien
                  </p>
                  <p className="text-lg font-black text-[#0F8A6B] tabular-nums">
                    {deck.safetyAndRisk.budayaScoreText}
                  </p>
                  <p className="text-[10px] text-slate-700 leading-snug line-clamp-3">
                    {deck.safetyAndRisk.ikpAnalisa}
                  </p>
                </div>
              </div>

              <div className="col-span-7 flex flex-col">
                <p className="text-xs font-extrabold text-[#064E3B] mb-2">
                  Profil Risiko Prioritas Rumah Sakit
                </p>
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full border-collapse text-[10px]">
                    <thead>
                      <tr className="bg-[#064E3B] text-white font-bold">
                        <th className="py-1.5 px-2 text-center w-8">No</th>
                        <th className="py-1.5 px-2 text-left">Pernyataan Risiko &amp; Unit</th>
                        <th className="py-1.5 px-2 text-center w-24">Status</th>
                        <th className="py-1.5 px-2 text-left">Pengendalian</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deck.safetyAndRisk.priorityRisks.map((r, i) => (
                        <tr
                          key={r.no}
                          className={i % 2 === 0 ? "bg-white" : "bg-slate-50/80"}
                        >
                          <td className="py-1.5 px-2 text-center font-bold border-t border-slate-100">
                            {r.no}
                          </td>
                          <td className="py-1.5 px-2 text-slate-900 border-t border-slate-100 leading-snug">
                            <span className="font-semibold block">{r.pernyataan}</span>
                            <span className="text-slate-500">({r.unit})</span>
                          </td>
                          <td className="py-1.5 px-2 text-center font-extrabold text-amber-800 bg-amber-50/80 border-t border-slate-100">
                            {r.skor}
                          </td>
                          <td className="py-1.5 px-2 text-slate-700 border-t border-slate-100 leading-snug">
                            {r.kontrol}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </SlideFrame>
        );

      default:
        // SLIDE 10: REKOMENDASI, RTL & PENUTUP
        return (
          <SlideFrame
            deck={deck}
            slideIdx={9}
            title={deck.slides[9].title}
            subtitle={deck.slides[9].subtitle}
          >
            <div className="h-full flex flex-col justify-between gap-3">
              <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <h4 className="text-xs font-extrabold text-[#064E3B] mb-2">
                    Fokus Perbaikan Berdasarkan Capaian Periode
                  </h4>
                  <ol className="list-decimal pl-4 space-y-2 text-[11px] text-slate-800 leading-snug">
                    {deck.recommendations.autoSystemActions.map((act, i) => (
                      <li key={i}>{act}</li>
                    ))}
                  </ol>
                </div>

                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4">
                  <h4 className="text-xs font-extrabold text-[#064E3B] mb-2">
                    Rekomendasi &amp; Tindak Lanjut Rapat Komite Mutu
                  </h4>
                  <ol className="list-decimal pl-4 space-y-1.5 text-[11px] text-slate-800 leading-snug">
                    {deck.recommendations.meetingRecommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="bg-[#064E3B] text-white rounded-xl py-3 px-5 text-center shrink-0">
                <p className="text-xs sm:text-sm font-extrabold tracking-wide uppercase">
                  Terima Kasih — Komite Mutu {deck.meta.hospitalName} Kota Sukabumi
                </p>
                <p className="text-[11px] text-emerald-200 mt-0.5">
                  Mengetahui: Direktur {deck.meta.hospitalName} — {deck.meta.direkturNama} (NIP.{" "}
                  {deck.meta.direkturNip})
                </p>
              </div>
            </div>
          </SlideFrame>
        );
    }
  };

  const stageSection = (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[100] bg-slate-950 flex flex-col justify-between p-4 sm:p-6"
          : "space-y-4"
      }
    >
      {/* Fullscreen Top Controls */}
      {isFullscreen && (
        <div className="flex items-center justify-between text-white shrink-0">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-bold text-emerald-300">{deck.meta.periodTitle}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-300 truncate max-w-xl">{deck.meta.meetingTitle}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPptx}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#10a37f] hover:bg-[#0e8f6e] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {isExporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              Download .pptx
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
            >
              <Minimize2 size={14} /> Keluar
            </button>
          </div>
        </div>
      )}

      {/* True 16:9 Slide Viewport */}
      <div
        className={
          isFullscreen
            ? "flex-1 flex items-center justify-center min-h-0 py-3"
            : "w-full flex justify-center"
        }
      >
        <div
          data-testid="rapat-pptx-slide-stage"
          className={`w-full ${
            isFullscreen ? "max-w-[1240px]" : "max-w-[1060px]"
          } aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.10)] bg-white`}
        >
          {renderSlideCanvas()}
        </div>
      </div>

      {/* Navigation & Speaker Notes Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${
          isFullscreen
            ? "text-white pt-1"
            : "max-w-[1060px] mx-auto bg-white border border-slate-200/80 rounded-2xl px-4 py-3"
        }`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="pptx-prev-slide-btn"
            onClick={goPrev}
            disabled={activeSlideIdx === 0}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              isFullscreen
                ? "bg-white/10 hover:bg-white/20 text-white"
                : "bg-slate-100 hover:bg-slate-200 text-slate-800"
            }`}
          >
            <ChevronLeft size={15} /> Sebelumnya
          </button>
          <span
            data-testid="pptx-slide-counter"
            className={`text-xs font-extrabold tabular-nums px-2 ${
              isFullscreen ? "text-emerald-300" : "text-slate-700"
            }`}
          >
            {activeSlideIdx + 1} / {totalSlides}
          </span>
          <button
            type="button"
            data-testid="pptx-next-slide-btn"
            onClick={goNext}
            disabled={activeSlideIdx === totalSlides - 1}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              isFullscreen
                ? "bg-white/10 hover:bg-white/20 text-white"
                : "bg-[#10a37f] hover:bg-[#0e8f6e] text-white"
            }`}
          >
            Berikutnya <ChevronRight size={15} />
          </button>
        </div>

        <p
          className={`text-xs flex-1 min-w-[240px] leading-snug ${
            isFullscreen ? "text-slate-300" : "text-slate-600"
          }`}
        >
          <span className="font-bold">Catatan Pembicara:</span> {currentSlideMeta.speakerNotes}
        </p>
      </div>

      {/* Horizontal Slide Picker Strip (Embedded Mode) */}
      {!isFullscreen && (
        <div className="max-w-[1060px] mx-auto grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
          {deck.slides.map((s, idx) => {
            const isActive = idx === activeSlideIdx;
            return (
              <button
                key={s.id}
                type="button"
                data-testid={`pptx-thumb-${s.index}`}
                onClick={() => setActiveSlideIdx(idx)}
                className={`text-left px-2 py-2 rounded-xl border transition-all cursor-pointer overflow-hidden ${
                  isActive
                    ? "bg-[#064E3B] text-white border-[#064E3B] shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40"
                }`}
              >
                <span
                  className={`block text-[10px] font-extrabold tabular-nums ${
                    isActive ? "text-emerald-300" : "text-slate-400"
                  }`}
                >
                  Slide {s.index}
                </span>
                <span className="block text-[10.5px] font-bold mt-0.5 leading-tight break-words line-clamp-2">
                  {s.navTitle}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div data-testid="rapat-presentation-deck" className="no-print space-y-5">
      {/* Period Selector & PowerPoint Export Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 drop-shadow-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-0.5">
            <h3 className="text-base md:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Presentation size={19} className="text-[#10a37f]" />
              Materi Presentasi PowerPoint Capaian Mutu Rumah Sakit
            </h3>
            <p className="text-xs text-slate-500">
              {totalSlides} Slide 16:9 · Periode {deck.meta.periodTitle} ({deck.meta.periodRange})
              {isSyncingData ? " · Menyinkronkan data mutu..." : " · Terhubung data input mutu aktif"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              data-testid="pptx-fullscreen-btn"
              onClick={() => setIsFullscreen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold transition-colors cursor-pointer"
            >
              <Maximize2 size={15} />
              Mode Presentasi
            </button>

            <button
              type="button"
              data-testid="download-pptx-btn"
              onClick={handleDownloadPptx}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10a37f] hover:bg-[#0e8f6e] text-white text-xs font-extrabold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {isExporting ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Download size={15} />
              )}
              {isExporting ? "Menyusun File .pptx..." : "Download PowerPoint (.pptx)"}
            </button>
          </div>
        </div>

        {/* Period Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
            <Calendar size={15} className="text-[#10a37f]" />
            <span>Periode Capaian:</span>
          </div>

          <select
            data-testid="pptx-periode-select"
            value={periodFilter.periode}
            onChange={(e) =>
              onChangePeriodFilter({ ...periodFilter, periode: e.target.value })
            }
            className="clay-select px-3.5 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
          >
            <option value="Bulanan">Bulanan</option>
            <option value="Triwulan">Triwulan</option>
            <option value="Semester">Semester</option>
            <option value="Tahunan">Tahunan</option>
          </select>

          {periodFilter.periode === "Bulanan" && (
            <select
              data-testid="pptx-bulan-select"
              value={periodFilter.bulan}
              onChange={(e) =>
                onChangePeriodFilter({ ...periodFilter, bulan: e.target.value })
              }
              className="clay-select px-3.5 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
            >
              {MONTH_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          )}

          {periodFilter.periode === "Triwulan" && (
            <select
              data-testid="pptx-triwulan-select"
              value={periodFilter.triwulan}
              onChange={(e) =>
                onChangePeriodFilter({ ...periodFilter, triwulan: e.target.value })
              }
              className="clay-select px-3.5 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
            >
              <option value="1">Triwulan I (Jan – Mar)</option>
              <option value="2">Triwulan II (Apr – Jun)</option>
              <option value="3">Triwulan III (Jul – Sep)</option>
              <option value="4">Triwulan IV (Okt – Des)</option>
            </select>
          )}

          {periodFilter.periode === "Semester" && (
            <select
              data-testid="pptx-semester-select"
              value={periodFilter.semester}
              onChange={(e) =>
                onChangePeriodFilter({ ...periodFilter, semester: e.target.value })
              }
              className="clay-select px-3.5 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
            >
              <option value="1">Semester I (Jan – Jun)</option>
              <option value="2">Semester II (Jul – Des)</option>
            </select>
          )}

          <select
            data-testid="pptx-tahun-select"
            value={periodFilter.tahun}
            onChange={(e) =>
              onChangePeriodFilter({ ...periodFilter, tahun: e.target.value })
            }
            className="clay-select px-3.5 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer tabular-nums"
          >
            {["2024", "2025", "2026", "2027"].map((yr) => (
              <option key={yr} value={yr}>
                Tahun {yr}
              </option>
            ))}
          </select>
        </div>

        {exportStatus && (
          <div
            className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${
              exportStatus.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-rose-50 border-rose-200 text-rose-900"
            }`}
          >
            {exportStatus.type === "ok" ? (
              <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle size={15} className="text-rose-600 shrink-0" />
            )}
            <span>{exportStatus.text}</span>
          </div>
        )}
      </div>

      {/* Interactive 16:9 Slide Stage + Thumbnail Picker */}
      {stageSection}
    </div>
  );
}
