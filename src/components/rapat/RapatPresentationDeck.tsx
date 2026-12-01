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
  GitCompareArrows,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LabelList,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  PresentationDeckPayload,
  PresentationIndicatorRow,
  PresentationInmComparisonRow,
  PresentationInmComparisonSummary,
  PresentationInmDetailSlideData,
  PresentationImpRsDetailSlideData,
  PresentationImpUnitRow,
  PresentationSlideMeta,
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
  compareTahun: string;
  compareBulan: string;
  compareTriwulan: string;
  compareSemester: string;
}

interface RapatPresentationDeckProps {
  deck: PresentationDeckPayload;
  periodFilter: RapatPresentationPeriodFilter;
  onChangePeriodFilter: (next: RapatPresentationPeriodFilter) => void;
  isSyncingData?: boolean;
}

/**
 * Shared RSUD Al-Mulk 16:9 Slide Template Canvas matching the official PPTX master
 * (`ppt_bg_waves.jpg` + optional top-right RSUD Al-Mulk logo mask).
 */
function OfficialSlideTemplate({
  showTopRightLogo = true,
  slideIdx,
  totalSlides,
  children,
}: {
  showTopRightLogo?: boolean;
  slideIdx: number;
  totalSlides: number;
  children: React.ReactNode;
}) {
  return (
    <div
      data-slide-index={slideIdx + 1}
      data-total-slides={totalSlides}
      className="w-full h-full bg-white relative overflow-hidden select-none flex flex-col justify-between font-sans text-slate-900"
    >
      {/* Official RSUD Al-Mulk Bottom Waves Background Template */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/rapat/ppt_bg_waves.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-fill pointer-events-none"
      />

      {/* White header mask to replace old UPT logo cleanly with UOBK RSUD Al-Mulk logo */}
      <div
        className="absolute top-0 right-0 bg-white pointer-events-none"
        style={{ width: "21%", height: "23%" }}
      />

      {showTopRightLogo && (
        <div
          className="absolute z-10 pointer-events-none flex items-center justify-center bg-white"
          style={{ top: "2.5%", right: "2.2%", width: "9.8%", height: "18.5%" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/rapat/logo_rsud_almulk.png"
            alt="RSUD Al-Mulk"
            className="w-full h-full object-contain"
          />
        </div>
      )}

      {/* Slide Foreground Content */}
      <div className="relative z-10 flex-1 flex flex-col min-h-0">{children}</div>
    </div>
  );
}

function OfficeSummaryTable({
  rows,
  headerColor = "#4472C4",
  avgHeaderLabel,
  compact = false,
}: {
  rows: PresentationIndicatorRow[];
  headerColor?: string;
  avgHeaderLabel: string;
  compact?: boolean;
}) {
  const isSpacious = rows.length <= 7;
  const rowPadClass = isSpacious
    ? "py-2.5 sm:py-3 px-2.5"
    : compact
      ? "py-1.5 sm:py-2 px-2"
      : "py-1.5 sm:py-2 px-2.5";

  return (
    <table
      className={`w-full border-collapse border border-white/80 ${
        isSpacious
          ? "text-[10.5px] sm:text-[12px]"
          : "text-[10px] sm:text-[11px]"
      }`}
    >
      <thead>
        <tr style={{ backgroundColor: headerColor }} className="text-white font-bold">
          <th className="py-2 sm:py-2.5 px-2 text-center border border-white/70 w-9">No</th>
          <th className="py-2 sm:py-2.5 px-2.5 text-left border border-white/70">Indikator</th>
          <th className="py-2 sm:py-2.5 px-2 text-center border border-white/70 w-24">Standar</th>
          <th className="py-2 sm:py-2.5 px-2 text-center border border-white/70 w-40">{avgHeaderLabel}</th>
          <th className="py-2 sm:py-2.5 px-2 text-center border border-white/70 w-32">Keterangan</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, idx) => {
          const zebra = idx % 2 === 0 ? "#D9E2F3" : "#EDF2FA";
          const ketText =
            r.status === "Tercapai"
              ? "Tercapai"
              : r.status === "Belum Tercapai"
                ? "Belum tercapai"
                : "Belum Input";
          const isUnmet = r.status === "Belum Tercapai";
          return (
            <tr key={`${r.code}-${idx}`} style={{ backgroundColor: zebra }}>
              <td
                className={`${rowPadClass} text-center border border-white/90 font-semibold text-slate-900 tabular-nums`}
              >
                {idx + 1}
              </td>
              <td
                className={`${rowPadClass} text-left border border-white/90 text-slate-900 leading-relaxed`}
              >
                {r.title}
              </td>
              <td
                className={`${rowPadClass} text-center border border-white/90 text-slate-900 font-medium tabular-nums`}
              >
                {r.target}
              </td>
              <td
                className={`${rowPadClass} text-center border border-white/90 font-bold text-slate-900 tabular-nums`}
              >
                {r.capaianText}
              </td>
              <td
                className={`${rowPadClass} text-center border border-white/90 font-bold ${
                  isUnmet
                    ? "text-red-600"
                    : r.status === "Tercapai"
                      ? "text-emerald-800"
                      : "text-slate-400 font-medium"
                }`}
              >
                {ketText}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function InmComparisonSlideTable({
  rows,
  summary,
}: {
  rows: PresentationInmComparisonRow[];
  summary: PresentationInmComparisonSummary;
}) {
  return (
    <div className="flex flex-col flex-1 min-h-0 gap-2">
      {/* Compact Dashboard-synced comparison summary strip */}
      <div
        data-testid="pptx-inm-comparison-summary"
        className="flex flex-wrap items-center justify-center gap-2 text-[10px] sm:text-[11px] font-bold"
      >
        <span className="px-2.5 py-0.5 rounded-md bg-[#EBF2FB] border border-[#4472C4]/30 text-[#1e3a8a] tabular-nums">
          Tercapai {summary.baseShortTag}: {summary.baseTercapai}/13
        </span>
        <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 tabular-nums">
          Tercapai {summary.currShortTag}: {summary.currTercapai}/13
        </span>
        <span className="px-2.5 py-0.5 rounded-md bg-white/90 border border-slate-200 text-emerald-700 tabular-nums">
          Membaik: {summary.improved}
        </span>
        <span className="px-2.5 py-0.5 rounded-md bg-white/90 border border-slate-200 text-slate-600 tabular-nums">
          Turun: {summary.declined} · Stabil: {summary.unchanged}
        </span>
      </div>

      {/* Spacious 13-row comparison table filling vertical canvas above bottom wave */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <table
          data-testid="pptx-inm-comparison-table"
          className="w-full border-collapse border border-white/85 text-[10px] sm:text-[11px]"
        >
          <thead>
            <tr style={{ backgroundColor: "#4472C4" }} className="text-white font-bold">
              <th className="py-2 px-1.5 text-center border border-white/75 w-8">No</th>
              <th className="py-2 px-2.5 text-left border border-white/75">Indikator</th>
              <th className="py-2 px-2 text-center border border-white/75 w-20">Standar</th>
              <th
                style={{ backgroundColor: "#365DA6" }}
                className="py-2 px-2 text-center border border-white/75 w-28"
              >
                Capaian {summary.baseShortTag}
              </th>
              <th className="py-2 px-2 text-center border border-white/75 w-28">
                Capaian {summary.currShortTag}
              </th>
              <th className="py-2 px-2 text-center border border-white/75 w-24">GAP</th>
              <th className="py-2 px-2 text-center border border-white/75 w-28">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => {
              const zebra = idx % 2 === 0 ? "#D9E2F3" : "#EDF2FA";
              const ketText =
                r.currStatus === "Tercapai"
                  ? "Tercapai"
                  : r.currStatus === "Belum Tercapai"
                    ? "Belum tercapai"
                    : "Belum Input";
              const isUnmet = r.currStatus === "Belum Tercapai";
              return (
                <tr key={`${r.code}-${idx}`} style={{ backgroundColor: zebra }}>
                  <td className="py-[5.5px] sm:py-[6.5px] px-1.5 text-center border border-white/90 font-semibold text-slate-900 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-[5.5px] sm:py-[6.5px] px-2.5 text-left border border-white/90 text-slate-900 leading-normal font-medium">
                    {r.title}
                  </td>
                  <td className="py-[5.5px] sm:py-[6.5px] px-2 text-center border border-white/90 text-slate-900 font-medium tabular-nums">
                    {r.target}
                  </td>
                  <td
                    className={`py-[5.5px] sm:py-[6.5px] px-2 text-center border border-white/90 tabular-nums ${
                      r.baseHasData
                        ? r.baseStatus === "Belum Tercapai"
                          ? "font-bold text-rose-700"
                          : "font-bold text-slate-900"
                        : "text-slate-400 font-medium"
                    }`}
                  >
                    {r.baseCapaianText}
                  </td>
                  <td
                    className={`py-[5.5px] sm:py-[6.5px] px-2 text-center border border-white/90 tabular-nums ${
                      r.currHasData
                        ? r.currStatus === "Belum Tercapai"
                          ? "font-bold text-rose-700"
                          : "font-bold text-slate-900"
                        : "text-slate-400 font-medium"
                    }`}
                  >
                    {r.currCapaianText}
                  </td>
                  <td className="py-[5.5px] sm:py-[6.5px] px-1.5 text-center border border-white/90 tabular-nums">
                    {r.trendStatus === "no_data" ? (
                      <span className="text-slate-400 font-medium">—</span>
                    ) : r.trendStatus === "improved" ? (
                      <span className="inline-flex items-center justify-center gap-0.5 font-extrabold text-emerald-700">
                        <ArrowUpRight size={12} />
                        <span>{r.deltaFormatted}</span>
                      </span>
                    ) : r.trendStatus === "declined" ? (
                      <span className="inline-flex items-center justify-center gap-0.5 font-extrabold text-red-600">
                        <ArrowDownRight size={12} />
                        <span>{r.deltaFormatted}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center gap-0.5 font-semibold text-slate-600">
                        <Minus size={11} />
                        <span>0%</span>
                      </span>
                    )}
                  </td>
                  <td
                    className={`py-[5.5px] sm:py-[6.5px] px-2 text-center border border-white/90 font-bold ${
                      isUnmet
                        ? "text-red-600"
                        : r.currStatus === "Tercapai"
                          ? "text-emerald-800"
                          : "text-slate-400 font-medium"
                    }`}
                  >
                    {ketText}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SlideLineTrendChart({
  labels,
  values,
  targetNum,
  height = 175,
}: {
  labels: string[];
  values: Array<number | null>;
  targetNum: number;
  height?: number;
}) {
  const data = labels.map((lbl, idx) => ({
    bulan: lbl.length > 5 && labels.length > 6 ? lbl.slice(0, 3) : lbl,
    Capaian: values[idx] ?? 0,
    Standar: targetNum,
  }));

  const maxVal = Math.max(100, targetNum, ...values.map((v) => v ?? 0));
  const yMax = Math.ceil(maxVal / 10) * 10;

  return (
    <div className="bg-white/95 border border-slate-300 rounded-md px-2.5 pt-2 pb-1">
      <p className="text-center text-[10.5px] font-bold text-slate-700 mb-1">Capaian</p>
      <div style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 14, right: 16, left: -16, bottom: 2 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="bulan" interval={0} tick={{ fontSize: 9.5, fill: "#334155" }} />
            <YAxis domain={[0, yMax]} tick={{ fontSize: 9.5, fill: "#334155" }} />
            <Tooltip contentStyle={{ fontSize: "10.5px" }} />
            <Legend wrapperStyle={{ fontSize: "10px" }} />
            <Line
              type="monotone"
              dataKey="Capaian"
              stroke="#4472C4"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: "#4472C4" }}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="Capaian"
                position="top"
                style={{ fontSize: 8.5, fill: "#1e3a8a", fontWeight: 700 }}
              />
            </Line>
            <Line
              type="monotone"
              dataKey="Standar"
              stroke="#ED7D31"
              strokeWidth={2}
              dot={{ r: 3, fill: "#ED7D31" }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function InmDetailCanvas({
  detail,
  slideIdx,
  totalSlides,
}: {
  detail: PresentationInmDetailSlideData;
  slideIdx: number;
  totalSlides: number;
}) {
  return (
    <OfficialSlideTemplate showTopRightLogo slideIdx={slideIdx} totalSlides={totalSlides}>
      <div className="px-5 pt-3 pb-1 pr-[12.5%]">
        <h3 className="text-sm sm:text-lg font-extrabold text-slate-900 leading-tight truncate">
          {detail.index + 1}. {detail.title}
        </h3>
      </div>

      <div className="grid grid-cols-12 gap-3.5 px-5 pb-2 flex-1 min-h-0">
        {/* Left column: Line Chart (top) + Analisa (bottom) */}
        <div className="col-span-5 flex flex-col gap-2 min-h-0">
          <SlideLineTrendChart
            labels={detail.monthLabels}
            values={detail.monthValues}
            targetNum={detail.targetNum}
            height={178}
          />
          <div className="bg-white/95 border border-slate-200 rounded-lg p-2.5 flex-1 min-h-0 overflow-hidden">
            <p className="text-[10.5px] sm:text-[11px] font-bold text-slate-900 mb-1">
              {detail.title}
            </p>
            <p className="text-[9.5px] sm:text-[10.5px] text-slate-800 leading-snug text-justify">
              {detail.analisa}
            </p>
          </div>
        </div>

        {/* Right column: PDSA 2-column 4-row table matching official PPT */}
        <div className="col-span-7 flex flex-col min-h-0">
          <table className="w-full h-full border-collapse border border-white text-[9.5px] sm:text-[10.5px]">
            <tbody>
              {(
                [
                  { label: "PLAN", items: detail.pdsa.plan, bg: "#E9EDF4" },
                  { label: "DO", items: detail.pdsa.do, bg: "#F4F6FA" },
                  { label: "STUDY", items: detail.pdsa.study, bg: "#E9EDF4" },
                  { label: "ACTION", items: detail.pdsa.action, bg: "#F4F6FA" },
                ] as const
              ).map((row) => (
                <tr key={row.label} style={{ backgroundColor: row.bg }}>
                  <td
                    style={{ backgroundColor: "#4472C4" }}
                    className="w-20 border border-white text-white font-extrabold text-center align-middle px-2 py-1.5 tracking-wide"
                  >
                    {row.label}
                  </td>
                  <td className="border border-white px-2.5 py-1.5 align-middle text-slate-900 leading-snug">
                    {row.items.length === 1 ? (
                      <p>{row.items[0]}</p>
                    ) : (
                      <ul className="list-disc pl-4 space-y-0.5">
                        {row.items.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </OfficialSlideTemplate>
  );
}

function ImpRsDetailCanvas({
  detail,
  slideIdx,
  totalSlides,
}: {
  detail: PresentationImpRsDetailSlideData;
  slideIdx: number;
  totalSlides: number;
}) {
  return (
    <OfficialSlideTemplate showTopRightLogo slideIdx={slideIdx} totalSlides={totalSlides}>
      <div className="px-6 pt-3 pb-1 pr-[12.5%]">
        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 uppercase tracking-wide leading-tight">
          {detail.groupTitle}
        </h3>
        <p className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5 leading-snug">
          {detail.letterPrefix}
          {detail.subTitle}
        </p>
      </div>

      <div className="px-6 pb-2 flex-1 flex flex-col justify-between gap-2.5 min-h-0">
        <div className="max-w-[74%] w-full mx-auto">
          <SlideLineTrendChart
            labels={detail.monthLabels}
            values={detail.monthValues}
            targetNum={detail.targetNum}
            height={172}
          />
        </div>

        {/* Two blue-accented boxes below: ANALISA (left) and TINDAK LANJUT (right) */}
        <div className="grid grid-cols-12 gap-3.5 flex-1 min-h-0">
          <div
            style={{ backgroundColor: "#EBF2FB", borderColor: "#4472C4" }}
            className="col-span-5 border-2 rounded-xl p-3 flex flex-col justify-start overflow-hidden"
          >
            <span
              style={{ backgroundColor: "#4472C4" }}
              className="inline-block self-start px-3 py-0.5 rounded text-white text-[10px] font-extrabold uppercase tracking-wide mb-1.5"
            >
              ANALISA
            </span>
            <p className="text-[10px] sm:text-[11px] text-slate-900 leading-snug text-justify">
              {detail.analisa}
            </p>
          </div>

          <div
            style={{ backgroundColor: "#EBF2FB", borderColor: "#4472C4" }}
            className="col-span-7 border-2 rounded-xl p-3 flex flex-col justify-start overflow-hidden"
          >
            <span
              style={{ backgroundColor: "#4472C4" }}
              className="inline-block self-start px-3 py-0.5 rounded text-white text-[10px] font-extrabold uppercase tracking-wide mb-1.5"
            >
              TINDAK LANJUT
            </span>
            <ul className="list-disc pl-4 space-y-1 text-[9.5px] sm:text-[10.5px] text-slate-900 leading-snug">
              {detail.tindakLanjut.slice(0, 4).map((tl, i) => (
                <li key={i}>{tl}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </OfficialSlideTemplate>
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
  const safeSlideIdx = Math.min(activeSlideIdx, Math.max(0, totalSlides - 1));
  const currentSlideMeta: PresentationSlideMeta = deck.slides[safeSlideIdx] || deck.slides[0];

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
        text: `File PowerPoint "${deck.meta.fileName}" (${totalSlides} Slide) berhasil diunduh.`,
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
    const slide = currentSlideMeta;
    switch (slide.kind) {
      case "cover":
        return (
          <OfficialSlideTemplate showTopRightLogo={false} slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            {/* Top-right Dual Logos: RSUD Al-Mulk + KARS Terakreditasi Paripurna */}
            <div className="flex justify-end items-center gap-3 px-6 pt-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/rapat/logo_rsud_almulk.png"
                alt="Logo RSUD Al-Mulk"
                className="h-14 sm:h-16 w-auto object-contain bg-white"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/rapat/logo_kars_paripurna.png"
                alt="Terakreditasi Paripurna KARS"
                className="h-14 sm:h-16 w-auto object-contain bg-white"
              />
            </div>

            <div className="flex-1 flex flex-col items-center justify-center text-center px-10 pb-10">
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 uppercase tracking-wide leading-tight max-w-4xl">
                UPAYA PENINGKATAN MUTU DAN KESELAMATAN PASIEN
              </h2>
              <p className="text-xl sm:text-3xl font-black text-slate-900 uppercase tracking-wide mt-2">
                UOBK RSUD AL-MULK KOTA SUKABUMI
              </p>
              <div className="mt-5 px-5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-extrabold text-[#0F8A6B] tracking-wide uppercase">
                {deck.meta.periodBanner}
              </div>
              <p className="mt-2.5 text-[11px] sm:text-xs font-semibold text-slate-600">
                {deck.meta.meetingDateFormatted} · {deck.meta.meetingLocation}
              </p>
            </div>
          </OfficialSlideTemplate>
        );

      case "pejuang_mutu":
        return (
          <OfficialSlideTemplate showTopRightLogo slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="grid grid-cols-12 gap-5 px-6 py-4 flex-1 min-h-0 items-center">
              <div className="col-span-5 h-full flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/rapat/struktur_organisasi_tim_mutu.jpg"
                  alt="Struktur Organisasi Tim Mutu"
                  className="max-h-full w-auto object-contain rounded-lg border border-slate-200 shadow-xs"
                />
              </div>

              <div className="col-span-7 flex flex-col justify-center pr-8 space-y-5">
                <div className="space-y-1">
                  <h3 className="text-xl sm:text-3xl font-black text-slate-900 uppercase leading-tight">
                    PEJUANG MUTU UNIT
                    <br />
                    UOBK RSUD AL MULK
                    <br />
                    KOTA SUKABUMI
                  </h3>
                </div>
                <div className="space-y-3 text-sm sm:text-lg text-slate-800 bg-white/85 rounded-xl p-4 border border-slate-200/90">
                  <p>
                    <strong className="text-[#064E3B]">Penanggung Jawab:</strong> Kepala Instalasi /
                    Kepala Unit
                  </p>
                  <p>
                    <strong className="text-[#064E3B]">Validator:</strong> Tim Mutu
                  </p>
                  <p>
                    <strong className="text-[#064E3B]">Pengumpul Data:</strong> Kepala Ruangan dan
                    PIC Data Unit
                  </p>
                </div>
              </div>
            </div>
          </OfficialSlideTemplate>
        );

      case "inm_overview":
        return (
          <OfficialSlideTemplate showTopRightLogo slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="px-7 pt-5 pb-3 pr-[13%]">
              <h3 className="text-xl sm:text-3xl font-black text-slate-900 leading-tight">
                (INM) Indikator Nasional Mutu
                <span className="block text-base sm:text-xl font-extrabold text-[#0F8A6B] mt-0.5">
                  PMK. NO 30 Tahun 2022
                </span>
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-6 px-7 pb-4 flex-1 items-center">
              <ol className="list-decimal pl-6 space-y-2 text-xs sm:text-sm font-bold text-slate-800 bg-white/85 rounded-xl p-4 border border-slate-200/80">
                {deck.inmPart1.map((item) => (
                  <li key={item.code}>{item.title}</li>
                ))}
              </ol>
              <ol
                start={8}
                className="list-decimal pl-6 space-y-2 text-xs sm:text-sm font-bold text-slate-800 bg-white/85 rounded-xl p-4 border border-slate-200/80"
              >
                {deck.inmPart2.map((item) => (
                  <li key={item.code}>{item.title}</li>
                ))}
              </ol>
            </div>
          </OfficialSlideTemplate>
        );

      case "inm_table_comparison":
        return (
          <OfficialSlideTemplate showTopRightLogo={false} slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="px-5 pt-2.5 pb-1.5 flex flex-col flex-1 min-h-0">
              <h3 className="text-center text-sm sm:text-xl font-black text-slate-900 uppercase tracking-tight mb-1.5">
                {slide.title}
              </h3>
              <InmComparisonSlideTable
                rows={deck.inmComparisonTable}
                summary={deck.inmComparisonSummary}
              />
            </div>
          </OfficialSlideTemplate>
        );

      case "inm_detail": {
        const detail = deck.inmDetails[slide.refIndex ?? 0] || deck.inmDetails[0];
        return (
          <InmDetailCanvas
            detail={detail}
            slideIdx={safeSlideIdx}
            totalSlides={totalSlides}
          />
        );
      }

      case "kemenkes_inm":
        return (
          <OfficialSlideTemplate showTopRightLogo slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="px-7 pt-4 pb-2 flex-1 flex flex-col min-h-0 gap-2">
              <div className="flex items-center justify-between pr-[12%]">
                <h3 className="text-lg sm:text-2xl font-black text-slate-900">
                  Pelaporan INM Ke KEMENKES
                </h3>
                <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-extrabold text-emerald-800">
                  Data Input Aktif: {deck.inmSummary.measured}/13 INM ({deck.meta.periodTitle})
                </span>
              </div>
              <div className="flex-1 min-h-0 flex items-center justify-center bg-white/90 rounded-xl border border-slate-200 p-2 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/rapat/pelaporan_inm_kemenkes.png"
                  alt="Monitoring Pelaporan INM ke Kemenkes"
                  className="max-h-full w-auto object-contain"
                />
              </div>
            </div>
          </OfficialSlideTemplate>
        );

      case "imprs_cover":
        return (
          <OfficialSlideTemplate showTopRightLogo slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="flex-1 flex flex-col items-center justify-center text-center px-10">
              <p className="text-4xl sm:text-6xl font-black text-[#0F8A6B] tracking-tight">
                IMP-RS
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                Indikator Mutu Prioritas Rumah Sakit
              </h2>
              <p className="mt-4 px-5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-[#064E3B]">
                {deck.meta.periodTitle} · Capaian {deck.impRsSummary.met}/{deck.impRsSummary.measured} Terukur ({deck.impRsSummary.pctText})
              </p>
            </div>
          </OfficialSlideTemplate>
        );

      case "imprs_table_1":
        return (
          <OfficialSlideTemplate showTopRightLogo={false} slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="px-6 pt-3 pb-2 flex flex-col flex-1 min-h-0">
              <h3 className="text-center text-base sm:text-2xl font-black text-slate-900 uppercase mb-2">
                {slide.title}
              </h3>
              <p className="text-xs font-extrabold text-[#4472C4] mb-1.5">
                1. Indikator Sasaran Keselamatan Pasien (SKP 1 – SKP 6)
              </p>
              <div className="flex-1 overflow-hidden">
                <OfficeSummaryTable
                  rows={deck.impRsRows.slice(0, 6)}
                  headerColor="#4472C4"
                  avgHeaderLabel={`Rata-rata Capaian ${deck.meta.periodTitle}`}
                  compact
                />
              </div>
            </div>
          </OfficialSlideTemplate>
        );

      case "imprs_table_2":
        return (
          <OfficialSlideTemplate showTopRightLogo slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="px-6 pt-4 pb-2 flex flex-col flex-1 min-h-0">
              <h3 className="text-left text-base sm:text-2xl font-black text-slate-900 uppercase mb-3 pr-[12%]">
                {slide.title} (Lanjutan)
              </h3>
              <div className="flex-1 overflow-hidden space-y-3">
                <OfficeSummaryTable
                  rows={deck.impRsRows.slice(6)}
                  headerColor="#4472C4"
                  avgHeaderLabel={`Rata-rata Capaian ${deck.meta.periodTitle}`}
                  compact
                />
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-800 flex items-center justify-between">
                  <span>
                    <strong>5. Indikator Manajemen Risiko:</strong> FMEA kebersihan di lingkungan UOBK RSUD Al-Mulk
                  </span>
                  <span className="font-bold text-[#0F8A6B]">Terintegrasi Risiko</span>
                </div>
              </div>
            </div>
          </OfficialSlideTemplate>
        );

      case "imprs_detail": {
        const detail = deck.impRsDetails[slide.refIndex ?? 0] || deck.impRsDetails[0];
        return (
          <ImpRsDetailCanvas
            detail={detail}
            slideIdx={safeSlideIdx}
            totalSlides={totalSlides}
          />
        );
      }

      case "imprs_fmea":
        return (
          <OfficialSlideTemplate showTopRightLogo slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="px-7 pt-5 pb-3 flex-1 flex flex-col min-h-0 gap-3">
              <div className="pr-[12%]">
                <h3 className="text-lg sm:text-2xl font-black text-slate-900 uppercase">
                  5. INDIKATOR MANAJEMEN RISIKO
                </h3>
                <p className="text-sm sm:text-lg font-bold text-[#0F8A6B] mt-0.5">
                  FMEA kebersihan di lingkungan UOBK RSUD Al-Mulk
                </p>
              </div>
              <div className="flex-1 overflow-hidden bg-white/95 border border-slate-200 rounded-xl p-3">
                <table className="w-full border-collapse text-[10.5px] sm:text-[11.5px]">
                  <thead>
                    <tr style={{ backgroundColor: "#4472C4" }} className="text-white font-bold">
                      <th className="py-2 px-2.5 w-8 text-center">No</th>
                      <th className="py-2 px-2.5 text-left">Unit Pemilik</th>
                      <th className="py-2 px-2.5 text-left">Prioritas Risiko</th>
                      <th className="py-2 px-2.5 text-left">Aksi Pengendalian</th>
                      <th className="py-2 px-2.5 text-center w-28">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deck.safetyAndRisk.priorityRisks.map((r, i) => (
                      <tr
                        key={r.no}
                        style={{ backgroundColor: i % 2 === 0 ? "#D9E2F3" : "#EDF2FA" }}
                      >
                        <td className="py-2.5 px-2.5 text-center font-bold border border-white">
                          {r.no}
                        </td>
                        <td className="py-2.5 px-2.5 font-bold border border-white leading-relaxed">{r.unit}</td>
                        <td className="py-2.5 px-2.5 border border-white leading-relaxed">{r.pernyataan}</td>
                        <td className="py-2.5 px-2.5 border border-white leading-relaxed">{r.kontrol}</td>
                        <td className="py-2.5 px-2.5 text-center font-bold border border-white text-[#064E3B]">
                          {r.skor}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </OfficialSlideTemplate>
        );

      case "imp_unit_table": {
        const chunk: PresentationImpUnitRow[] =
          deck.impUnitChunks[slide.refIndex ?? 0] || [];
        return (
          <OfficialSlideTemplate showTopRightLogo slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="px-6 pt-3.5 pb-2 flex-1 flex flex-col min-h-0">
              <h3 className="text-base sm:text-2xl font-black text-slate-900 uppercase mb-2 pr-[12%]">
                {slide.title}
              </h3>
              <div className="flex-1 overflow-hidden">
                <table className="w-full border-collapse border border-white text-[10px] sm:text-[11px]">
                  <thead>
                    <tr style={{ backgroundColor: "#C00000" }} className="text-white font-bold">
                      <th className="py-2 px-2 text-center border border-white/80 w-10">No</th>
                      <th className="py-2 px-2.5 text-left border border-white/80">Indikator</th>
                      <th className="py-2 px-2 text-center border border-white/80 w-24">
                        Standar
                      </th>
                      <th className="py-2 px-2 text-center border border-white/80 w-32">
                        Rata-rata Capaian
                      </th>
                      <th className="py-2 px-2 text-center border border-white/80 w-28">
                        Keterangan
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {chunk.map((row, idx) => {
                      const zebra = idx % 2 === 0 ? "#F9E2E2" : "#FDF2F2";
                      const isUnmet = row.isMet === false;
                      return (
                        <tr key={row.no} style={{ backgroundColor: zebra }}>
                          <td className="py-2 px-2 text-center border border-white font-bold text-slate-900 tabular-nums">
                            {row.no}
                          </td>
                          <td className="py-2 px-2.5 text-left border border-white text-slate-900 leading-normal">
                            {row.title}
                          </td>
                          <td className="py-2 px-2 text-center border border-white text-slate-900 tabular-nums">
                            {row.standar}
                          </td>
                          <td className="py-2 px-2 text-center border border-white font-bold text-slate-900 tabular-nums">
                            {row.capaianText}
                          </td>
                          <td
                            className={`py-2 px-2 text-center border border-white font-bold ${
                              isUnmet
                                ? "text-red-700"
                                : row.isMet
                                  ? "text-emerald-800"
                                  : "text-slate-400"
                            }`}
                          >
                            {row.keterangan}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </OfficialSlideTemplate>
        );
      }

      case "ikp_monitoring": {
        const pieData =
          deck.safetyAndRisk.ikpTotal > 0
            ? deck.safetyAndRisk.ikpCounts.filter((c) => c.jumlah > 0)
            : [{ jenis: "Nihil (0)", jumlah: 1, colorHex: "CBD5E1" }];
        const details = deck.safetyAndRisk.incidentDetails;
        return (
          <OfficialSlideTemplate showTopRightLogo slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="grid grid-cols-12 gap-3.5 px-5 pt-3 pb-2 flex-1 min-h-0">
              {/* Left Column: Pie Chart + Monitoring IKP Kemenkes image */}
              <div className="col-span-6 flex flex-col gap-2 min-h-0">
                <div className="bg-white/95 border border-slate-200 rounded-xl p-2">
                  <p className="text-center text-xs font-extrabold text-slate-900 uppercase">
                    INSIDEN KESELAMATAN PASIEN (Total: {deck.safetyAndRisk.ikpTotal})
                  </p>
                  <div className="w-full h-[145px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="jumlah"
                          nameKey="jenis"
                          cx="50%"
                          cy="50%"
                          outerRadius={46}
                          isAnimationActive={false}
                          label={({ name, value }) =>
                            deck.safetyAndRisk.ikpTotal > 0 ? `${name}: ${value}` : "0 Insiden"
                          }
                        >
                          {pieData.map((entry, idx) => (
                            <Cell key={idx} fill={`#${entry.colorHex}`} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ fontSize: "10.5px" }} />
                        <Legend wrapperStyle={{ fontSize: "9.5px" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="flex-1 min-h-0 bg-white border border-slate-200 rounded-xl p-1.5 flex items-center justify-center overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/rapat/monitoring_ikp_kemenkes.jpg"
                    alt="Monitoring Status IKP Rumah Sakit"
                    className="max-h-full w-auto object-contain"
                  />
                </div>
              </div>

              {/* Right Column: Live IKP descriptions + Narrative callout */}
              <div className="col-span-6 flex flex-col gap-2.5 min-h-0 pr-[16%]">
                <div className="bg-white/95 border border-slate-300 rounded-xl p-3 flex-1 overflow-hidden space-y-1.5 text-[10px] sm:text-[10.5px] leading-snug">
                  <p className="font-extrabold text-[#064E3B] uppercase text-xs">
                    Rincian Jenis IKP ({deck.meta.periodRange})
                  </p>
                  <p>
                    <strong>Jenis KNC ({deck.safetyAndRisk.ikpCounts[0]?.jumlah ?? 0}):</strong>{" "}
                    {details.knc.length > 0 ? details.knc.join("; ") : "Tidak ada kejadian KNC."}
                  </p>
                  <p>
                    <strong>Jenis KTC ({deck.safetyAndRisk.ikpCounts[1]?.jumlah ?? 0}):</strong>{" "}
                    {details.ktc.length > 0 ? details.ktc.join("; ") : "Tidak ada kejadian KTC."}
                  </p>
                  <p>
                    <strong>Jenis KTD ({deck.safetyAndRisk.ikpCounts[2]?.jumlah ?? 0}):</strong>{" "}
                    {details.ktd.length > 0 ? details.ktd.join("; ") : "Tidak ada kejadian KTD."}
                  </p>
                  <p>
                    <strong>Jenis KPC ({deck.safetyAndRisk.ikpCounts[3]?.jumlah ?? 0}):</strong>{" "}
                    {details.kpc.length > 0 ? details.kpc.slice(0, 3).join("; ") : "Tidak ada laporan KPC."}
                  </p>
                  <p>
                    <strong>Sentinel ({deck.safetyAndRisk.ikpCounts[4]?.jumlah ?? 0})</strong> ·{" "}
                    <span>Budaya Keselamatan: {deck.safetyAndRisk.budayaScoreText}</span>
                  </p>
                </div>

                <div className="bg-slate-50/95 border border-slate-300 rounded-xl p-3 text-[10px] text-slate-800 leading-snug">
                  <p className="font-bold text-slate-900 mb-0.5">Evaluasi Budaya &amp; Pelaporan:</p>
                  <p className="line-clamp-4">{deck.safetyAndRisk.ikpAnalisa}</p>
                </div>
              </div>
            </div>
          </OfficialSlideTemplate>
        );
      }

      case "alur_ikp":
        return (
          <OfficialSlideTemplate showTopRightLogo slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="px-7 pt-4 pb-2 flex-1 flex flex-col min-h-0 gap-2">
              <h3 className="text-center text-lg sm:text-2xl font-black text-slate-900 uppercase pr-[10%]">
                ALUR PELAPORAN INSIDEN INTERNAL
              </h3>
              <div className="flex-1 min-h-0 flex items-center justify-center bg-white/95 rounded-xl border border-slate-200 p-2 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/rapat/alur_pelaporan_insiden.png"
                  alt="Alur Pelaporan Insiden Internal RSUD Al-Mulk"
                  className="max-h-full w-auto object-contain"
                />
              </div>
            </div>
          </OfficialSlideTemplate>
        );

      default:
        // closing
        return (
          <OfficialSlideTemplate showTopRightLogo slideIdx={safeSlideIdx} totalSlides={totalSlides}>
            <div className="flex-1 flex flex-col items-center justify-center text-center px-10 pb-8">
              <h2 className="text-3xl sm:text-5xl font-black text-slate-900">
                Terima kasih ………………..
              </h2>
              <p className="mt-4 text-sm sm:text-base font-bold text-[#0F8A6B]">
                Komite Mutu UOBK RSUD Al-Mulk Kota Sukabumi
              </p>
              <p className="text-xs text-slate-600 mt-1">
                {deck.meta.periodTitle} ({deck.meta.periodRange}) · Mengetahui: {deck.meta.direkturNama}
              </p>
            </div>
          </OfficialSlideTemplate>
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
      {isFullscreen && (
        <div className="flex items-center justify-between text-white shrink-0">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-bold text-emerald-300">{deck.meta.periodTitle}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-300 truncate max-w-xl">{currentSlideMeta.title}</span>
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

      {/* Navigation Bar */}
      <div
        className={`flex flex-wrap items-center justify-center gap-3 ${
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
            disabled={safeSlideIdx === 0}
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
            {safeSlideIdx + 1} / {totalSlides}
          </span>
          <button
            type="button"
            data-testid="pptx-next-slide-btn"
            onClick={goNext}
            disabled={safeSlideIdx === totalSlides - 1}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              isFullscreen
                ? "bg-white/10 hover:bg-white/20 text-white"
                : "bg-[#10a37f] hover:bg-[#0e8f6e] text-white"
            }`}
          >
            Berikutnya <ChevronRight size={15} />
          </button>
        </div>
      </div>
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

        {/* Period & Year Comparison Filter Controls (Synced with Dashboard) */}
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
              onChange={(e) => {
                const val = e.target.value;
                onChangePeriodFilter({
                  ...periodFilter,
                  bulan: val,
                  compareBulan:
                    periodFilter.compareBulan === periodFilter.bulan
                      ? val
                      : periodFilter.compareBulan,
                });
              }}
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
              onChange={(e) => {
                const val = e.target.value;
                onChangePeriodFilter({
                  ...periodFilter,
                  triwulan: val,
                  compareTriwulan:
                    periodFilter.compareTriwulan === periodFilter.triwulan
                      ? val
                      : periodFilter.compareTriwulan,
                });
              }}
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
              onChange={(e) => {
                const val = e.target.value;
                onChangePeriodFilter({
                  ...periodFilter,
                  semester: val,
                  compareSemester:
                    periodFilter.compareSemester === periodFilter.semester
                      ? val
                      : periodFilter.compareSemester,
                });
              }}
              className="clay-select px-3.5 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
            >
              <option value="1">Semester I (Jan – Jun)</option>
              <option value="2">Semester II (Jul – Des)</option>
            </select>
          )}

          <select
            data-testid="pptx-tahun-select"
            value={periodFilter.tahun}
            onChange={(e) => {
              const newYr = e.target.value;
              const autoPrev = String(Math.max(2024, Number(newYr) - 1));
              onChangePeriodFilter({
                ...periodFilter,
                tahun: newYr,
                compareTahun:
                  periodFilter.compareTahun === newYr
                    ? autoPrev
                    : periodFilter.compareTahun,
              });
            }}
            className="clay-select px-3.5 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer tabular-nums"
          >
            {["2024", "2025", "2026", "2027"].map((yr) => (
              <option key={yr} value={yr}>
                Tahun {yr}
              </option>
            ))}
          </select>

          <div className="hidden sm:block h-5 w-px bg-slate-200 mx-0.5" />

          {/* Comparison Year / Period Controls (Integrated with Dashboard) */}
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1e3a8a]">
            <GitCompareArrows size={15} className="text-[#4472C4]" />
            <span>Pembanding:</span>
          </div>

          {periodFilter.periode === "Bulanan" && (
            <select
              data-testid="pptx-compare-bulan-select"
              value={periodFilter.compareBulan}
              onChange={(e) =>
                onChangePeriodFilter({ ...periodFilter, compareBulan: e.target.value })
              }
              className="clay-select px-3 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer"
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
              data-testid="pptx-compare-triwulan-select"
              value={periodFilter.compareTriwulan}
              onChange={(e) =>
                onChangePeriodFilter({ ...periodFilter, compareTriwulan: e.target.value })
              }
              className="clay-select px-3 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer"
            >
              <option value="1">Triwulan I</option>
              <option value="2">Triwulan II</option>
              <option value="3">Triwulan III</option>
              <option value="4">Triwulan IV</option>
            </select>
          )}

          {periodFilter.periode === "Semester" && (
            <select
              data-testid="pptx-compare-semester-select"
              value={periodFilter.compareSemester}
              onChange={(e) =>
                onChangePeriodFilter({ ...periodFilter, compareSemester: e.target.value })
              }
              className="clay-select px-3 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer"
            >
              <option value="1">Semester I</option>
              <option value="2">Semester II</option>
            </select>
          )}

          <select
            data-testid="pptx-compare-tahun-select"
            value={periodFilter.compareTahun}
            onChange={(e) =>
              onChangePeriodFilter({ ...periodFilter, compareTahun: e.target.value })
            }
            className="clay-select px-3 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer tabular-nums"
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
