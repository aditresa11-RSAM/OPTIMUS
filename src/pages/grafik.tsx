import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useStore } from "@/store/useStore";
import { supabase } from "@/lib/supabase";
import {
  INDONESIAN_MONTHS,
  adaptMasterProfileFromDb,
  getLocalCurrentYearMonth,
  mapDbInputsToMutuPayloads,
  parseIsoDateParts,
} from "@/lib/mutuSync";
import {
  GrafikCategoryFilter,
  GrafikIndicatorEvaluation,
  buildGrafikIndicatorEvaluation,
  normalizeGrafikCategory,
  resolveGrafikPeriodMeta,
  sortAndFilterGrafikProfiles,
} from "@/components/grafik/grafikHelpers";
import {
  Activity,
  Check,
  ClipboardCheck,
  Filter,
  Search,
} from "lucide-react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  LabelList,
  Legend as RechartsLegend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";

const CATEGORY_TABS: GrafikCategoryFilter[] = [
  "INM",
  "IMP-RS",
  "IMP-Unit",
  "SPM",
  "Semua",
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const pointMeta = payload[0]?.payload;
    return (
      <div className="bg-white p-3 border border-gray-100 shadow-xl rounded-xl">
        <p className="text-xs font-bold text-gray-800 mb-2">
          {pointMeta?.name || label}
        </p>
        {payload.map((entry: any, index: number) => (
          <div
            key={index}
            className="flex flex-row items-center justify-between gap-4 mb-1"
          >
            <div className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-[10px] font-semibold text-gray-500 uppercase">
                {entry.name}
              </span>
            </div>
            <span
              className="text-xs font-black"
              style={{ color: entry.color }}
            >
              {entry.dataKey === "capaian" && pointMeta?.hasInput === false
                ? "Belum Input (0%)"
                : `${entry.value}%`}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const TwoDShadowBar = (props: any) => {
  const { fill, x, y, width, height } = props;

  if (height === undefined || height <= 0 || Number.isNaN(height)) {
    return <rect x={x} y={y} width={width} height={0} fill={fill} />;
  }

  const radius = Math.min(6, width / 2);
  const path = `
    M ${x},${y + height}
    L ${x},${y + radius}
    A ${radius},${radius} 0 0,1 ${x + radius},${y}
    L ${x + width - radius},${y}
    A ${radius},${radius} 0 0,1 ${x + width},${y + radius}
    L ${x + width},${y + height}
    Z
  `;

  return (
    <g>
      <path
        d={path}
        fill="#000000"
        opacity="0.18"
        style={{ transform: "translate(3px, 3px)", filter: "blur(1.5px)" }}
      />
      <path d={path} fill={fill} />
    </g>
  );
};

const CustomLineLabel = (props: any) => {
  const { x, y, value, index, type, data } = props;
  if (value === undefined || value === null) return null;

  const entry = data[index] || {};
  const targetVal = entry.target !== undefined ? entry.target : 0;
  const capaianVal = entry.capaian !== undefined ? entry.capaian : 0;

  const isClose = Math.abs(targetVal - capaianVal) < 5;
  const isSame = targetVal === capaianVal;

  let yOffset = type === "target" ? -22 : 22;
  if (isSame || isClose) {
    yOffset = type === "target" ? -26 : 26;
  }

  const color = type === "target" ? "#DC2626" : "#2563EB";
  const strokeColor = type === "target" ? "#fecaca" : "#bfdbfe";
  const bgColor = "rgba(255, 255, 255, 0.92)";

  const textStr = `${value}%`;
  const charWidth = 7;
  const rectWidth = textStr.length * charWidth + 16;
  const rectHeight = 20;

  let xOffset = -(rectWidth / 2);
  if (index === 0) xOffset = -(rectWidth / 2) + 10;
  if (index === data.length - 1) xOffset = -(rectWidth / 2) - 10;

  return (
    <g transform={`translate(${x},${y})`}>
      <rect
        x={xOffset}
        y={yOffset - rectHeight / 2}
        width={rectWidth}
        height={rectHeight}
        fill={bgColor}
        stroke={strokeColor}
        strokeWidth="1"
        rx="6"
        ry="6"
      />
      <text
        x={xOffset + rectWidth / 2}
        y={yOffset + 4}
        fill={color}
        fontSize="10.5"
        fontWeight="bold"
        textAnchor="middle"
      >
        {textStr}
      </text>
    </g>
  );
};

const LineChartTooltip = ({
  active,
  payload,
  label,
  indicatorName,
  isReverse,
}: any) => {
  if (active && payload && payload.length) {
    const pointMeta = payload[0]?.payload;
    const capaianEntry = payload.find((p: any) => p.dataKey === "capaian");
    const targetEntry = payload.find((p: any) => p.dataKey === "target");

    const capaian = capaianEntry ? capaianEntry.value : 0;
    const target = targetEntry ? targetEntry.value : 0;
    const hasInput = pointMeta?.hasInput !== false;

    let diff = (capaian - target).toFixed(2);
    if (diff.endsWith(".00")) diff = diff.split(".")[0];

    const isSuccess = isReverse ? capaian <= target : capaian >= target;
    const statusText = !hasInput
      ? "Belum Ada Input"
      : isSuccess
        ? "Tercapai"
        : "Belum Tercapai";
    const statusColor = !hasInput
      ? "text-slate-600 bg-slate-50 border-slate-200"
      : isSuccess
        ? "text-emerald-700 bg-emerald-50 border-emerald-200"
        : "text-red-700 bg-red-50 border-red-200";

    return (
      <div className="bg-white p-4 border border-gray-100 shadow-xl rounded-xl min-w-[205px] z-50">
        <h4 className="text-[13px] font-bold text-gray-800 mb-1 leading-tight">
          {indicatorName}
        </h4>
        <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Periode: {pointMeta?.name || label}
        </p>

        <div className="flex flex-col gap-2 mb-3">
          <div className="flex justify-between items-center bg-blue-50/50 p-2 rounded-lg border border-blue-100/50">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-blue-600" />
              <span className="text-xs font-semibold text-slate-600">
                Capaian
              </span>
            </div>
            <span className="text-sm font-bold text-blue-700">
              {hasInput ? `${capaian}%` : "- (0%)"}
            </span>
          </div>
          <div className="flex justify-between items-center bg-red-50/50 p-2 rounded-lg border border-red-100/50">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-600" />
              <span className="text-xs font-semibold text-slate-600">
                Target
              </span>
            </div>
            <span className="text-sm font-bold text-red-700">{target}%</span>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 font-medium tracking-wide">
              SELISIH
            </span>
            <span
              className={`text-[13px] font-black ${
                !hasInput
                  ? "text-slate-400"
                  : isSuccess
                    ? "text-emerald-600"
                    : "text-red-600"
              }`}
            >
              {hasInput ? `${Number(diff) >= 0 ? "+" : ""}${diff}%` : "-"}
            </span>
          </div>
          <div
            className={`px-2.5 py-1 rounded-md border text-[10px] font-black uppercase tracking-wider ${statusColor}`}
          >
            {statusText}
          </div>
        </div>
      </div>
    );
  }
  return null;
};

function badgeClassForColor(colorStatus: "green" | "orange" | "red" | "empty") {
  if (colorStatus === "green") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200/80";
  }
  if (colorStatus === "orange") {
    return "bg-orange-50 text-orange-700 border-orange-200/80";
  }
  if (colorStatus === "red") {
    return "bg-red-50 text-red-600 border-red-200/80";
  }
  return "bg-slate-50 text-slate-400 border-slate-200/70";
}

export default function Grafik() {
  const dataMutuList = useStore((state) => state.dataMutuList);
  const setDataMutuList = useStore((state) => state.setDataMutuList);
  const indicatorProfiles = useStore((state) => state.indicatorProfiles);
  const setIndicatorProfiles = useStore((state) => state.setIndicatorProfiles);

  const [chartType, setChartType] = useState<"bar" | "line">("bar");
  const [categoryFilter, setCategoryFilter] =
    useState<GrafikCategoryFilter>("INM");
  const [tableSearch, setTableSearch] = useState("");
  const [onlyMeasuredCharts, setOnlyMeasuredCharts] = useState(false);
  const [showAllCharts, setShowAllCharts] = useState(false);

  const initialNow = useMemo(() => getLocalCurrentYearMonth(), []);
  const [periodeMode, setPeriodeMode] = useState("Triwulan");
  const [selectedBulan, setSelectedBulan] = useState(initialNow.monthName);
  const [selectedTriwulan, setSelectedTriwulan] = useState(() => {
    const q = Math.floor(initialNow.monthIndex / 3) + 1;
    return String(q);
  });
  const [selectedSemester, setSelectedSemester] = useState(() =>
    initialNow.monthIndex < 6 ? "1" : "2",
  );
  const [selectedTahun, setSelectedTahun] = useState(initialNow.yearStr);

  // Reset expansion state when category filter changes
  const handleSelectCategory = (rawCat: string) => {
    setCategoryFilter(normalizeGrafikCategory(rawCat));
    setTableSearch("");
    setShowAllCharts(false);
  };

  // Real-time Supabase sync for indicator profiles and inputs
  useEffect(() => {
    const syncSupabaseData = async () => {
      try {
        const [profRes, inpRes] = await Promise.all([
          supabase
            .from("master_indikator")
            .select("*")
            .order("created_at", { ascending: true }),
          supabase
            .from("indicator_inputs")
            .select("*")
            .order("created_at", { ascending: true }),
        ]);

        let activeProfiles = useStore.getState().indicatorProfiles;
        if (!profRes.error && Array.isArray(profRes.data) && profRes.data.length > 0) {
          activeProfiles = profRes.data.map(adaptMasterProfileFromDb);
          setIndicatorProfiles(activeProfiles);
        }

        if (!inpRes.error && Array.isArray(inpRes.data)) {
          setDataMutuList(mapDbInputsToMutuPayloads(inpRes.data, activeProfiles));
        }
      } catch (err) {
        console.warn("Supabase fetch failed on Grafik:", err);
      }
    };

    syncSupabaseData();

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncSupabaseData();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const inputsChannel = supabase
      .channel("grafik-inputs-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "indicator_inputs" },
        () => syncSupabaseData(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "master_indikator" },
        () => syncSupabaseData(),
      )
      .subscribe();

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      supabase.removeChannel(inputsChannel);
    };
  }, [setDataMutuList, setIndicatorProfiles]);

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    dataMutuList.forEach((d) => {
      const parts = parseIsoDateParts(d.tanggal);
      if (parts) years.add(parts.year);
    });
    const curYear = new Date().getFullYear();
    for (let i = 0; i < 4; i++) years.add(curYear - i);
    return Array.from(years)
      .sort((a, b) => b - a)
      .map(String);
  }, [dataMutuList]);

  const periodMeta = useMemo(
    () =>
      resolveGrafikPeriodMeta({
        periodeMode,
        selectedBulan,
        selectedTriwulan,
        selectedSemester,
        selectedTahun,
      }),
    [periodeMode, selectedBulan, selectedTriwulan, selectedSemester, selectedTahun],
  );

  const activeProfilesInCategory = useMemo(
    () => sortAndFilterGrafikProfiles(indicatorProfiles, categoryFilter),
    [indicatorProfiles, categoryFilter],
  );

  const chartData: GrafikIndicatorEvaluation[] = useMemo(
    () =>
      activeProfilesInCategory.map((profile, idx) =>
        buildGrafikIndicatorEvaluation({
          profile,
          index: idx,
          periodMeta,
          dataMutuList,
          selectedTahun,
        }),
      ),
    [activeProfilesInCategory, periodMeta, dataMutuList, selectedTahun],
  );

  const tableHeading = useMemo(() => {
    if (categoryFilter === "INM") {
      return `${chartData.length || 13} Indikator Nasional Mutu (INM)`;
    }
    if (categoryFilter === "IMP-RS") {
      return `${chartData.length} Indikator Mutu Prioritas RS (IMP-RS)`;
    }
    if (categoryFilter === "IMP-Unit") {
      return `${chartData.length} Indikator Mutu Prioritas Unit (IMP-Unit)`;
    }
    if (categoryFilter === "SPM") {
      return `${chartData.length} Standar Pelayanan Minimal (SPM)`;
    }
    return `${chartData.length} Semua Indikator Mutu RS`;
  }, [categoryFilter, chartData.length]);

  const filteredTableRows = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return chartData;
    return chartData.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [chartData, tableSearch]);

  const tercapaiCount = useMemo(
    () => chartData.filter((d) => d.status === "Tercapai").length,
    [chartData],
  );
  const belumTercapaiCount = useMemo(
    () =>
      chartData.filter(
        (d) => d.status === "Belum Tercapai" || d.status === "Mendekati Target",
      ).length,
    [chartData],
  );
  const emptyCount = useMemo(
    () => chartData.filter((d) => !d.hasData).length,
    [chartData],
  );

  const filteredChartCards = useMemo(() => {
    const base = onlyMeasuredCharts
      ? filteredTableRows.filter((d) => d.hasData)
      : filteredTableRows;
    return base;
  }, [filteredTableRows, onlyMeasuredCharts]);

  const INITIAL_LARGE_LIMIT = 30;
  const visibleChartCards = useMemo(() => {
    if (showAllCharts || filteredChartCards.length <= INITIAL_LARGE_LIMIT) {
      return filteredChartCards;
    }
    return filteredChartCards.slice(0, INITIAL_LARGE_LIMIT);
  }, [filteredChartCards, showAllCharts]);

  const scrollToIndicatorChart = (id: string) => {
    const el = document.getElementById(`grafik-card-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-6 pb-16 w-full max-w-full px-2 sm:px-4 md:px-0 overflow-x-hidden md:overflow-visible">
      {/* Hero Banner */}
      <div id="grafik-header-panel" className="relative pt-0 group">
        <div className="bg-white rounded-3xl border border-emerald-200/60 drop-shadow-card p-4 sm:p-5 md:py-5 md:px-6 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-4 min-h-[152px] sm:min-h-[162px] transition-all duration-300">
          <div className="absolute top-0 left-8 right-8 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent pointer-events-none" />

          <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-[55%] xl:w-[50%] pointer-events-none z-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/uploads/hospital_background_3d.png?v=3"
              alt="Gedung RSUD Al-Mulk 3D Animation"
              className="w-full h-full object-cover object-[center_35%] opacity-100 select-none"
            />
          </div>

          <div className="relative z-10 flex items-start gap-3.5 md:gap-4 flex-1 min-w-0 w-full lg:max-w-[60%] xl:max-w-[62%]">
            <div className="w-1.5 self-stretch bg-[#10a37f] rounded-full shrink-0 shadow-[0_0_12px_rgba(16,163,127,0.4)]" />

            <div className="space-y-1.5 sm:space-y-2 min-w-0">
              <h1 className="text-2xl sm:text-3xl md:text-[31px] font-extrabold text-[#10a37f] tracking-tight leading-tight">
                Grafik Capaian Mutu
              </h1>

              <p className="text-xs sm:text-[13px] md:text-sm font-bold text-slate-800 leading-snug pt-0.5">
                Tabel Rincian Bulanan, Grafik Tren, Analisa, Rekomendasi, Rencana Tindak Lanjut &amp; PDSA
              </p>

              <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed italic max-w-xl">
                &quot;Pemantauan capaian indikator mutu per bulan secara rinci beserta evaluasi tindak lanjut terintegrasi.&quot;
              </p>
            </div>
          </div>

          <div className="hidden lg:block w-[240px] xl:w-[300px] shrink-0 pointer-events-none" />
        </div>
      </div>

      {/* Filter Parameter & Tipe Grafik */}
      <div className="drop-shadow-card p-5 sm:p-6 space-y-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-3xl opacity-50 pointer-events-none" />
        <div className="flex items-center justify-between flex-wrap gap-3 mb-2">
          <div className="flex items-center gap-2">
            <Filter className="text-emerald-600" size={16} />
            <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest">
              Filter Parameter
            </h3>
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#10a37f] border border-emerald-200/70 text-[10px] font-extrabold">
              {periodMeta.periodSummaryBadge}
            </span>
          </div>

          {/* Chart Type Toggle Button */}
          <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setChartType("bar")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                chartType === "bar"
                  ? "bg-white text-emerald-800 shadow-sm border border-gray-200"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              Bar Chart
            </button>
            <button
              type="button"
              onClick={() => setChartType("line")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                chartType === "line"
                  ? "bg-white text-emerald-800 shadow-sm border border-gray-200"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              Line Chart
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 relative z-10">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Kategori Mutu
            </label>
            <select
              aria-label="Kategori Mutu"
              value={categoryFilter}
              onChange={(e) => handleSelectCategory(e.target.value)}
              className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-bold text-gray-700 shadow-3xs cursor-pointer"
            >
              <option value="INM">INM</option>
              <option value="IMP-RS">IMP-RS</option>
              <option value="IMP-Unit">IMP-Unit</option>
              <option value="SPM">SPM</option>
              <option value="Semua">Semua Kategori</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Tipe Periode
            </label>
            <select
              aria-label="Tipe Periode"
              value={periodeMode}
              onChange={(e) => setPeriodeMode(e.target.value)}
              className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-bold text-gray-700 shadow-3xs cursor-pointer"
            >
              <option value="Bulanan">Bulanan</option>
              <option value="Triwulan">Triwulan</option>
              <option value="Semester">Semester</option>
              <option value="Tahunan">Tahunan</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Bulan / Termin
            </label>
            {periodeMode === "Bulanan" && (
              <select
                aria-label="Pilih Bulan"
                value={selectedBulan}
                onChange={(e) => setSelectedBulan(e.target.value)}
                className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-xs font-bold text-gray-700 shadow-3xs cursor-pointer"
              >
                {INDONESIAN_MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            )}
            {periodeMode === "Triwulan" && (
              <select
                aria-label="Pilih Triwulan"
                value={selectedTriwulan}
                onChange={(e) => setSelectedTriwulan(e.target.value)}
                className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-xs font-bold text-gray-700 shadow-3xs cursor-pointer"
              >
                <option value="1">Triwulan I (Jan-Mar)</option>
                <option value="2">Triwulan II (Apr-Jun)</option>
                <option value="3">Triwulan III (Jul-Sep)</option>
                <option value="4">Triwulan IV (Okt-Des)</option>
              </select>
            )}
            {periodeMode === "Semester" && (
              <select
                aria-label="Pilih Semester"
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-xs font-bold text-gray-700 shadow-3xs cursor-pointer"
              >
                <option value="1">Semester I (Jan-Jun)</option>
                <option value="2">Semester II (Jul-Des)</option>
              </select>
            )}
            {periodeMode === "Tahunan" && (
              <select
                disabled
                className="px-3 py-2.5 bg-gray-100 border border-gray-200 rounded-xl opacity-60 text-xs font-bold text-gray-400"
              >
                <option>Sepanjang Tahun (Jan-Des)</option>
              </select>
            )}
          </div>

          <div className="flex flex-col gap-1.5 lg:col-span-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Tahun
            </label>
            <select
              aria-label="Pilih Tahun"
              value={selectedTahun}
              onChange={(e) => setSelectedTahun(e.target.value)}
              className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-bold text-gray-700 shadow-3xs cursor-pointer w-full"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 1: TABEL RINCIAN CAPAIAN MUTU PER BULAN (ALA DASHBOARD + LEBIH RINCI) */}
      <div
        data-testid="grafik-rekap-table-card"
        className="clay-surface p-4 md:p-6 lg:p-8 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2
                data-testid="grafik-table-heading"
                className="text-xl md:text-2xl font-extrabold text-[#10a37f] tracking-tight leading-normal"
              >
                {tableHeading}
              </h2>
            </div>
            <p className="text-xs font-semibold text-slate-500">
              Capaian Mutu Periode{" "}
              <strong className="text-slate-700">
                {periodMeta.longPeriodName}
              </strong>
              {periodMeta.months.length > 1
                ? ` (${periodMeta.months[0]} - ${
                    periodMeta.months[periodMeta.months.length - 1]
                  })`
                : ""}
            </p>
          </div>

          {/* Category Tab Switcher Matching Dashboard Style */}
          <div
            role="tablist"
            aria-label="Kategori indikator grafik mutu"
            data-testid="grafik-category-tabs"
            className="inline-flex flex-wrap items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 gap-1 self-start lg:self-auto"
          >
            {CATEGORY_TABS.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={categoryFilter === cat}
                data-testid={`grafik-tab-${cat}`}
                onClick={() => handleSelectCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  categoryFilter === cat
                    ? "bg-[#10a37f] text-white shadow-xs"
                    : "text-slate-600 hover:text-emerald-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Strip & Optional Quick Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
              Tercapai: {tercapaiCount}
            </span>
            <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/70">
              Belum Tercapai / Mendekati: {belumTercapaiCount}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              Belum Ada Input: {emptyCount}
            </span>
          </div>

          {chartData.length > 14 && (
            <div className="relative w-full sm:w-64">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Cari indikator..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#10a37f] outline-none text-xs font-semibold text-slate-700"
              />
            </div>
          )}
        </div>

        {/* Detailed Monthly Breakdown Table */}
        <div className="overflow-hidden drop-shadow-table rounded-2xl border border-emerald-100/80">
          <div className="overflow-x-auto ultra-thin-scrollbar touch-pan-x">
            <table
              data-testid="grafik-rekap-table"
              className="w-full min-w-[680px] text-left border-collapse"
            >
              <thead>
                <tr className="bg-[#10a37f] text-white">
                  <th className="py-3 px-3 font-black text-[10px] md:text-xs border-r border-white/15 w-12 text-center">
                    NO
                  </th>
                  <th className="py-3 px-4 font-black text-[10px] md:text-xs uppercase tracking-wider border-r border-white/15 min-w-[230px]">
                    INDIKATOR MUTU
                  </th>
                  <th className="py-3 px-3 font-black text-[10px] md:text-xs text-center uppercase tracking-wider border-r border-white/15 w-24 whitespace-nowrap">
                    TARGET
                  </th>
                  {periodMeta.shortMonths.map((mLabel, mIdx) => (
                    <th
                      key={`${mLabel}-${mIdx}`}
                      className="py-3 px-2.5 font-black text-[10px] md:text-xs text-center uppercase tracking-wider border-r border-white/15 bg-[#0e8f6e]/70 w-20 whitespace-nowrap"
                    >
                      {mLabel}
                    </th>
                  ))}
                  <th className="py-3 px-3 font-black text-[10px] md:text-xs text-center uppercase tracking-wider border-r border-white/15 w-28 whitespace-nowrap">
                    CAPAIAN
                  </th>
                  <th className="py-3 px-3 font-black text-[10px] md:text-xs text-center uppercase tracking-wider w-32 whitespace-nowrap">
                    STATUS
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTableRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5 + periodMeta.shortMonths.length}
                      className="py-10 px-6 text-center text-xs md:text-sm font-bold text-slate-400"
                    >
                      Tidak ditemukan indikator pada kategori {categoryFilter}.
                    </td>
                  </tr>
                ) : (
                  filteredTableRows.map((item, idx) => (
                    <tr
                      key={item.id || idx}
                      onClick={() => scrollToIndicatorChart(item.id)}
                      title="Klik untuk melihat grafik, analisa, RTL & PDSA indikator ini"
                      className={`border-b border-gray-100 hover:bg-emerald-50/55 transition-colors cursor-pointer ${
                        idx % 2 === 0 ? "bg-white" : "bg-[#fafdfc]"
                      }`}
                    >
                      <td className="py-3 px-3 text-xs md:text-sm font-bold text-gray-500 text-center border-r border-gray-100">
                        {item.no}
                      </td>
                      <td className="py-3 px-4 text-xs md:text-sm font-extrabold text-gray-800 leading-snug border-r border-gray-100">
                        <span>{item.name}</span>
                        {categoryFilter === "Semua" && (
                          <span className="ml-2 inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                            {item.category}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs md:text-sm font-black text-emerald-950 text-center border-r border-gray-100 whitespace-nowrap">
                        {item.targetDisplay}
                      </td>
                      {item.monthlyCells.map((cell) => (
                        <td
                          key={cell.monthName}
                          className="py-2.5 px-2 text-center border-r border-gray-100"
                        >
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-black whitespace-nowrap border min-w-[52px] text-center ${badgeClassForColor(
                              cell.colorStatus,
                            )}`}
                          >
                            {cell.displayValue}
                          </span>
                        </td>
                      ))}
                      <td className="py-2.5 px-3 text-center border-r border-gray-100">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-black whitespace-nowrap border min-w-[64px] text-center ${badgeClassForColor(
                            item.colorStatus,
                          )}`}
                        >
                          {item.capaianDisplay}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap border ${badgeClassForColor(
                            item.colorStatus,
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECTION 2: HEADER DERETAN GRAFIK PER INDIKATOR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div>
          <h2 className="text-lg md:text-xl font-black text-slate-800 tracking-tight">
            Grafik Tren, Analisa, Rekomendasi, RTL &amp; PDSA — {tableHeading}
          </h2>
          <p className="text-xs font-medium text-slate-500 mt-0.5">
            Menampilkan {visibleChartCards.length} dari {filteredChartCards.length}{" "}
            grafik indikator kategori {categoryFilter} untuk {periodMeta.longPeriodName}.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setOnlyMeasuredCharts((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
              onlyMeasuredCharts
                ? "bg-[#10a37f] text-white border-[#10a37f]"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {onlyMeasuredCharts
              ? "Tampilkan Semua Indikator"
              : "Filter: Hanya Yang Sudah Diinput"}
          </button>
        </div>
      </div>

      {/* SECTION 3: DERETAN GRAFIK BERURUT KE BAWAH */}
      {filteredChartCards.length === 0 ? (
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm relative min-h-[340px] flex flex-col items-center justify-center">
          <div className="h-20 w-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-5 border-4 border-white shadow-[0_0_40px_rgba(0,0,0,0.03)]">
            <Activity size={34} strokeWidth={1.5} />
          </div>
          <h3 className="text-lg font-extrabold text-slate-800">
            Belum Terdapat Data Capaian Mutu pada Filter Terpilih
          </h3>
          <p className="text-slate-500 text-sm font-medium text-center mt-2 max-w-md leading-relaxed">
            Tidak ada indikator berdata input pada {periodMeta.longPeriodName}.
            Anda dapat mematikan filter atau melakukan penginputan data baru.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
            {onlyMeasuredCharts && (
              <button
                type="button"
                onClick={() => setOnlyMeasuredCharts(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold cursor-pointer"
              >
                Tampilkan Semua Indikator
              </button>
            )}
            <Link
              href="/input"
              className="px-6 py-2.5 bg-[#10a37f] hover:bg-[#0e8f6e] text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              Input Data Sekarang
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 w-full">
          {visibleChartCards.map((d) => (
            <div
              key={d.id}
              id={`grafik-card-${d.id}`}
              data-testid="grafik-indicator-card"
              className="drop-shadow-card p-4 sm:p-6 md:p-8 flex flex-col w-full min-w-0 overflow-hidden box-border scroll-mt-24"
            >
              {/* Card Header */}
              <div className="mb-6 border-b border-gray-100 pb-5 flex flex-col items-center text-center">
                <h3 className="text-xl md:text-2xl font-black text-slate-800 uppercase leading-snug break-words">
                  {d.name}
                </h3>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1.5 break-words">
                  UOBK RSUD AL-MULK KOTA SUKABUMI
                </p>
                <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-md w-fit mt-3 border border-emerald-100/50 break-words">
                  Periode :{" "}
                  {periodMeta.months.length > 1
                    ? `${d.longPeriodName} (${periodMeta.months[0]} - ${
                        periodMeta.months[periodMeta.months.length - 1]
                      })`
                    : d.longPeriodName}
                </p>
              </div>

              {/* Bar / Line Chart */}
              <div className="relative w-full h-[290px] md:h-[380px] lg:h-[420px] shrink-0 mt-2 mb-8">
                <div className="absolute inset-0 overflow-hidden">
                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                    debounce={50}
                    minWidth={0}
                  >
                    {chartType === "bar" ? (
                      <ComposedChart
                        data={d.series}
                        margin={{ top: 22, right: 14, left: -18, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#E2E8F0"
                        />
                        <XAxis
                          dataKey={
                            d.series.length > 6 ? "shortName" : "name"
                          }
                          tick={{
                            fontSize: 11,
                            fill: "#64748b",
                            fontWeight: 600,
                          }}
                          axisLine={false}
                          tickLine={false}
                          dy={10}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tickFormatter={(val) => (val === 0 ? "0" : val)}
                          tick={{
                            fontSize: 10,
                            fill: "#94a3b8",
                            fontWeight: 600,
                          }}
                          axisLine={false}
                          tickLine={false}
                          tickCount={5}
                        />
                        <RechartsTooltip
                          content={<CustomTooltip />}
                          cursor={{ fill: "transparent" }}
                        />
                        <RechartsLegend
                          verticalAlign="bottom"
                          align="center"
                          iconType="circle"
                          wrapperStyle={{
                            fontSize: "11px",
                            fontWeight: 600,
                            paddingTop: "15px",
                          }}
                        />
                        <Bar
                          shape={<TwoDShadowBar />}
                          dataKey="capaian"
                          name="Capaian"
                          fill="#2563EB"
                          maxBarSize={48}
                          isAnimationActive={false}
                        >
                          <LabelList
                            dataKey="capaian"
                            position="top"
                            offset={10}
                            formatter={(val: number) => `${val}%`}
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              fill: "#2563EB",
                            }}
                          />
                        </Bar>
                        <Bar
                          shape={<TwoDShadowBar />}
                          dataKey="target"
                          name="Target"
                          fill="#DC2626"
                          maxBarSize={48}
                          isAnimationActive={false}
                        >
                          <LabelList
                            dataKey="target"
                            position="top"
                            offset={10}
                            formatter={(val: number) => `${val}%`}
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              fill: "#DC2626",
                            }}
                          />
                        </Bar>
                      </ComposedChart>
                    ) : (
                      <LineChart
                        data={d.series}
                        margin={{ top: 24, right: 30, left: -18, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#E2E8F0"
                        />
                        <XAxis
                          dataKey={
                            d.series.length > 6 ? "shortName" : "name"
                          }
                          tick={{
                            fontSize: 11,
                            fill: "#64748b",
                            fontWeight: 600,
                          }}
                          axisLine={false}
                          tickLine={false}
                          dy={10}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tickFormatter={(val) => (val === 0 ? "0" : val)}
                          tick={{
                            fontSize: 10,
                            fill: "#94a3b8",
                            fontWeight: 600,
                          }}
                          axisLine={false}
                          tickLine={false}
                          tickCount={5}
                        />
                        <RechartsTooltip
                          content={
                            <LineChartTooltip
                              indicatorName={d.name}
                              isReverse={d.isReverse}
                            />
                          }
                          cursor={{
                            strokeDasharray: "3 3",
                            stroke: "#cbd5e1",
                          }}
                        />
                        <RechartsLegend
                          verticalAlign="bottom"
                          align="center"
                          iconType="circle"
                          wrapperStyle={{
                            fontSize: "11px",
                            fontWeight: 600,
                            paddingTop: "15px",
                          }}
                        />
                        <Line
                          dataKey="target"
                          name="Target"
                          type="monotone"
                          stroke="#DC2626"
                          strokeWidth={4}
                          dot={{
                            r: 5,
                            fill: "#DC2626",
                            strokeWidth: 2,
                            stroke: "#fff",
                          }}
                          activeDot={{ r: 8, strokeWidth: 0 }}
                          isAnimationActive={false}
                        >
                          <LabelList
                            dataKey="target"
                            content={(props) => (
                              <CustomLineLabel
                                {...props}
                                type="target"
                                data={d.series}
                              />
                            )}
                          />
                        </Line>
                        <Line
                          dataKey="capaian"
                          name="Capaian"
                          type="monotone"
                          stroke="#2563EB"
                          strokeWidth={4}
                          dot={{
                            r: 5,
                            fill: "#2563EB",
                            strokeWidth: 2,
                            stroke: "#fff",
                          }}
                          activeDot={{ r: 8, strokeWidth: 0 }}
                          isAnimationActive={false}
                        >
                          <LabelList
                            dataKey="capaian"
                            content={(props) => (
                              <CustomLineLabel
                                {...props}
                                type="capaian"
                                data={d.series}
                              />
                            )}
                          />
                        </Line>
                      </LineChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 1. ANALISA CAPAIAN */}
              <div className="bg-slate-50/80 p-5 md:p-6 rounded-2xl border border-slate-100 mb-5 w-full overflow-hidden">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Analisa Capaian
                </h4>
                <div className="text-sm text-slate-700 leading-relaxed font-medium whitespace-pre-wrap text-justify break-words">
                  {d.analisa}
                </div>
              </div>

              {/* 2. REKOMENDASI */}
              <div className="bg-white p-5 md:p-6 rounded-2xl border border-emerald-100 shadow-sm mb-5 w-full overflow-hidden">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Rekomendasi
                </h4>
                <ul className="space-y-3">
                  {d.rekomendasiList.map((rec, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="bg-emerald-100 text-emerald-600 rounded-full p-0.5 mt-0.5 shrink-0">
                        <Check size={14} strokeWidth={3} />
                      </div>
                      <span className="text-sm font-semibold text-slate-700 leading-relaxed break-words">
                        {rec}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 3. RENCANA TINDAK LANJUT (RTL) */}
              <div className="bg-white p-5 md:p-6 rounded-2xl border border-amber-200/70 shadow-sm mb-5 w-full overflow-hidden">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <ClipboardCheck size={15} className="text-amber-600" />
                  Rencana Tindak Lanjut (RTL)
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs sm:text-sm border border-slate-200 rounded-xl overflow-hidden">
                    <thead>
                      <tr className="bg-amber-50/80 text-slate-800 font-extrabold">
                        <th className="border border-slate-200 py-2.5 px-3 w-10 text-center">
                          No
                        </th>
                        <th className="border border-slate-200 py-2.5 px-3 text-left">
                          Rencana Kegiatan / Tindak Lanjut
                        </th>
                        <th className="border border-slate-200 py-2.5 px-3 text-left w-48">
                          Penanggung Jawab (PIC)
                        </th>
                        <th className="border border-slate-200 py-2.5 px-3 text-center w-44">
                          Target Waktu / Evaluasi
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.rtlItems.map((rtl, rIdx) => (
                        <tr
                          key={rIdx}
                          className={
                            rIdx % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                          }
                        >
                          <td className="border border-slate-200 py-2.5 px-3 text-center font-bold text-slate-500">
                            {rIdx + 1}
                          </td>
                          <td className="border border-slate-200 py-2.5 px-3 font-semibold text-slate-700">
                            {rtl.kegiatan}
                          </td>
                          <td className="border border-slate-200 py-2.5 px-3 font-bold text-emerald-800">
                            {rtl.pic}
                          </td>
                          <td className="border border-slate-200 py-2.5 px-3 text-center font-semibold text-slate-600">
                            {rtl.targetWaktu}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 4. PDSA */}
              <div className="bg-white p-5 md:p-6 rounded-2xl border border-slate-200 shadow-sm w-full overflow-hidden">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  PDSA (Plan – Do – Study – Action)
                </h4>
                <div className="grid grid-cols-1 gap-3.5 w-full">
                  <div className="flex flex-col sm:flex-row bg-slate-50 rounded-xl overflow-hidden border border-slate-100">
                    <div className="bg-indigo-600 text-white sm:w-24 w-full py-2 sm:py-0 flex items-center justify-center font-black text-xs tracking-widest shrink-0">
                      PLAN
                    </div>
                    <div className="p-4 text-sm font-semibold text-slate-700 w-full break-words">
                      {d.pdsa.plan}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row bg-slate-50 rounded-xl overflow-hidden border border-slate-100">
                    <div className="bg-blue-600 text-white sm:w-24 w-full py-2 sm:py-0 flex items-center justify-center font-black text-xs tracking-widest shrink-0">
                      DO
                    </div>
                    <div className="p-4 text-sm font-semibold text-slate-700 w-full break-words">
                      {d.pdsa.do}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row bg-slate-50 rounded-xl overflow-hidden border border-slate-100">
                    <div className="bg-amber-500 text-white sm:w-24 w-full py-2 sm:py-0 flex items-center justify-center font-black text-xs tracking-widest shrink-0">
                      STUDY
                    </div>
                    <div className="p-4 text-sm font-semibold text-slate-700 w-full break-words">
                      {d.pdsa.study}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row bg-slate-50 rounded-xl overflow-hidden border border-slate-100">
                    <div className="bg-emerald-600 text-white sm:w-24 w-full py-2 sm:py-0 flex items-center justify-center font-black text-xs tracking-widest shrink-0">
                      ACTION
                    </div>
                    <div className="p-4 text-sm font-semibold text-slate-700 w-full break-words">
                      {d.pdsa.action}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {!showAllCharts &&
            filteredChartCards.length > INITIAL_LARGE_LIMIT && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowAllCharts(true)}
                  className="px-6 py-3 rounded-2xl bg-[#10a37f] hover:bg-[#0e8f6e] text-white text-xs font-extrabold shadow-md cursor-pointer transition-colors"
                >
                  Tampilkan Semua {filteredChartCards.length} Grafik ({filteredChartCards.length - INITIAL_LARGE_LIMIT} Lainnya)
                </button>
              </div>
            )}
        </div>
      )}
    </div>
  );
}
