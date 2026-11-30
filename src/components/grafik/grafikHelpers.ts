import {
  INDONESIAN_MONTHS,
  aggregateEntriesCapaian,
  evaluateAchievementStatus,
  isReverseIndicatorTarget,
  normalizeCategory,
  parseIsoDateParts,
  parseNumericTarget,
} from "@/lib/mutuSync";
import { formatTarget } from "../../../lib/utils";
import type { DataMutuPayload, IndicatorProfile } from "@/store/useStore";
import { generateGrafikAnalysis } from "./grafikAnalysisEngine";

export type GrafikCategoryFilter = "INM" | "IMP-RS" | "IMP-Unit" | "SPM" | "Semua";

export interface GrafikPeriodMeta {
  months: string[];
  shortMonths: string[];
  longPeriodName: string;
  shortPeriod: string;
  periodSummaryBadge: string;
}

export interface GrafikMonthlyCell {
  monthName: string;
  shortName: string;
  capaian: number | null;
  displayValue: string;
  colorStatus: "green" | "orange" | "red" | "empty";
  countInputs: number;
}

export interface GrafikSeriesPoint {
  name: string;
  shortName: string;
  capaian: number;
  target: number;
  hasInput: boolean;
}

export interface GrafikRtlItem {
  kegiatan: string;
  pic: string;
  targetWaktu: string;
}

export interface GrafikPdsa {
  plan: string;
  do: string;
  study: string;
  action: string;
  planPoints: string[];
  doPoints: string[];
  studyPoints: string[];
  actionPoints: string[];
}

export interface GrafikIndicatorEvaluation {
  no: number;
  id: string;
  name: string;
  category: string;
  rawTargetStr: string;
  targetDisplay: string;
  target: number;
  unit: string;
  capaian: number;
  capaianDisplay: string;
  hasData: boolean;
  status: "Tercapai" | "Mendekati Target" | "Belum Tercapai" | "Belum Ada Data";
  colorStatus: "green" | "orange" | "red" | "empty";
  isReverse: boolean;
  monthlyCells: GrafikMonthlyCell[];
  series: GrafikSeriesPoint[];
  analisa: string;
  rekomendasiList: string[];
  rtlItems: GrafikRtlItem[];
  pdsa: GrafikPdsa;
  longPeriodName: string;
}

const SHORT_MONTH_MAP: Record<string, string> = {
  Januari: "Jan",
  Februari: "Feb",
  Maret: "Mar",
  April: "Apr",
  Mei: "Mei",
  Juni: "Jun",
  Juli: "Jul",
  Agustus: "Agu",
  September: "Sep",
  Oktober: "Okt",
  November: "Nov",
  Desember: "Des",
};

const INM_RANK_MATCHERS: Array<[number, (lower: string) => boolean]> = [
  [1, (t) => t.includes("kebersihan tangan") || t.includes("hand hygiene")],
  [2, (t) => t.includes("alat pelindung diri") || t.includes("apd")],
  [3, (t) => t.includes("identifikasi")],
  [4, (t) => t.includes("seksio") || t.includes("sectio") || t.includes("caesarea")],
  [5, (t) => t.includes("waktu tunggu") || t.includes("rawat jalan")],
  [6, (t) => t.includes("penundaan operasi") || t.includes("elektif")],
  [7, (t) => t.includes("visite") || t.includes("dpjp")],
  [8, (t) => t.includes("hasil kritis") || t.includes("laboratorium")],
  [9, (t) => t.includes("formularium") || t.includes("fornas")],
  [10, (t) => t.includes("alur klinis") || t.includes("clinical pathway")],
  [11, (t) => t.includes("jatuh")],
  [12, (t) => t.includes("komplain") || t.includes("pengaduan")],
  [13, (t) => t.includes("kepuasan")],
];

function getInmRank(title: string): number {
  const lower = (title || "").toLowerCase();
  for (const [rank, matcher] of INM_RANK_MATCHERS) {
    if (matcher(lower)) return rank;
  }
  return 99;
}

export function normalizeGrafikCategory(raw: string): GrafikCategoryFilter {
  if (!raw || raw === "Semua") return "Semua";
  const norm = normalizeCategory(raw);
  if (norm === "INM" || norm === "IMP-RS" || norm === "IMP-Unit" || norm === "SPM") {
    return norm;
  }
  return "INM";
}

export function resolveGrafikPeriodMeta(params: {
  periodeMode: string;
  selectedBulan: string;
  selectedTriwulan: string;
  selectedSemester: string;
  selectedTahun: string;
}): GrafikPeriodMeta {
  const { periodeMode, selectedBulan, selectedTriwulan, selectedSemester, selectedTahun } = params;
  const allMonths = [...INDONESIAN_MONTHS];

  let months: string[] = [];
  let longPeriodName = `Tahun ${selectedTahun}`;
  let shortPeriod = "Tahunan";
  let periodSummaryBadge = `Tahunan ${selectedTahun} (Jan–Des)`;

  if (periodeMode === "Bulanan") {
    months = [selectedBulan];
    longPeriodName = `Bulan ${selectedBulan} Tahun ${selectedTahun}`;
    shortPeriod = "Bulanan";
    periodSummaryBadge = `${selectedBulan} ${selectedTahun}`;
  } else if (periodeMode === "Triwulan") {
    const t = Math.min(4, Math.max(1, parseInt(selectedTriwulan, 10) || 1));
    const startIdx = (t - 1) * 3;
    months = allMonths.slice(startIdx, startIdx + 3);
    const roman = ["I", "II", "III", "IV"][t - 1];
    longPeriodName = `Triwulan ${roman} Tahun ${selectedTahun}`;
    shortPeriod = "Triwulan";
    periodSummaryBadge = `Triwulan ${roman} ${selectedTahun} (${SHORT_MONTH_MAP[months[0]]}–${SHORT_MONTH_MAP[months[2]]})`;
  } else if (periodeMode === "Semester") {
    const s = parseInt(selectedSemester, 10) === 2 ? 2 : 1;
    months = s === 1 ? allMonths.slice(0, 6) : allMonths.slice(6, 12);
    const roman = s === 1 ? "I" : "II";
    longPeriodName = `Semester ${roman} Tahun ${selectedTahun}`;
    shortPeriod = "Semester";
    periodSummaryBadge = `Semester ${roman} ${selectedTahun} (${SHORT_MONTH_MAP[months[0]]}–${SHORT_MONTH_MAP[months[5]]})`;
  } else {
    months = allMonths;
  }

  return {
    months,
    shortMonths: months.map((m) => SHORT_MONTH_MAP[m] || m.slice(0, 3)),
    longPeriodName,
    shortPeriod,
    periodSummaryBadge,
  };
}

export function sortAndFilterGrafikProfiles(
  indicatorProfiles: IndicatorProfile[],
  categoryFilter: string,
): IndicatorProfile[] {
  const normalizedCat = normalizeGrafikCategory(categoryFilter);

  const filterInmClean = (items: IndicatorProfile[]) => {
    const seenTitles = new Set<string>();
    const cleaned = items.filter((item) => {
      if (normalizeCategory(item.category) !== "INM") return false;
      const titleLower = (item.indicator_title || "").toLowerCase();
      if (titleLower.includes("dokter") && titleLower.includes("kebersihan tangan")) {
        return false;
      }
      const key = titleLower.replace(/[^a-z0-9]/g, "");
      if (seenTitles.has(key)) return false;
      seenTitles.add(key);
      return true;
    });
    cleaned.sort((a, b) => getInmRank(a.indicator_title) - getInmRank(b.indicator_title));
    return cleaned.slice(0, 13);
  };

  if (normalizedCat === "INM") {
    return filterInmClean(indicatorProfiles);
  }

  if (normalizedCat === "Semua") {
    const inm = filterInmClean(indicatorProfiles);
    const others = indicatorProfiles.filter(
      (p) => normalizeCategory(p.category) !== "INM",
    );
    return [...inm, ...others];
  }

  return indicatorProfiles.filter(
    (p) => normalizeCategory(p.category) === normalizedCat,
  );
}

function formatPercentText(val: number): string {
  const fixed = parseFloat(val.toFixed(1));
  return `${fixed}%`;
}

export function buildGrafikIndicatorEvaluation(params: {
  profile: IndicatorProfile;
  index: number;
  periodMeta: GrafikPeriodMeta;
  dataMutuList: DataMutuPayload[];
  selectedTahun: string;
}): GrafikIndicatorEvaluation {
  const { profile, index, periodMeta, dataMutuList, selectedTahun } = params;
  const rawTargetOverall = profile.target ?? 80;
  const isReverse = isReverseIndicatorTarget(rawTargetOverall, profile.reverse);
  const parsedTargetOverall = parseNumericTarget(
    rawTargetOverall,
    isReverse ? 0 : 80,
  );

  const periodAllInputs: DataMutuPayload[] = [];
  const monthlyCells: GrafikMonthlyCell[] = [];
  const series: GrafikSeriesPoint[] = [];

  periodMeta.months.forEach((monthName, mIdx) => {
    const matchingInputs = dataMutuList.filter((d) => {
      if (d.indikator_id !== profile.id) return false;
      const parts = parseIsoDateParts(d.tanggal);
      if (!parts) return false;
      return String(parts.year) === String(selectedTahun) && parts.monthName === monthName;
    });

    if (matchingInputs.length > 0) {
      periodAllInputs.push(...matchingInputs);
    }

    const shortName = SHORT_MONTH_MAP[monthName] || periodMeta.shortMonths[mIdx] || monthName.slice(0, 3);
    const rawTargetMonth = profile.target ?? matchingInputs[0]?.target ?? 80;
    const parsedTargetMonth = parseNumericTarget(
      rawTargetMonth,
      isReverse ? 0 : 80,
    );

    if (matchingInputs.length > 0) {
      const agg = aggregateEntriesCapaian(matchingInputs);
      const val = parseFloat(agg.capaian.toFixed(1));
      const evalRes = evaluateAchievementStatus(val, rawTargetMonth, profile.reverse);
      monthlyCells.push({
        monthName,
        shortName,
        capaian: val,
        displayValue: formatPercentText(val),
        colorStatus: evalRes.colorStatus,
        countInputs: matchingInputs.length,
      });
      series.push({
        name: monthName,
        shortName,
        capaian: parseFloat(agg.capaian.toFixed(2)),
        target: parsedTargetMonth,
        hasInput: true,
      });
    } else {
      monthlyCells.push({
        monthName,
        shortName,
        capaian: null,
        displayValue: "-",
        colorStatus: "empty",
        countInputs: 0,
      });
      series.push({
        name: monthName,
        shortName,
        capaian: 0,
        target: parsedTargetMonth,
        hasInput: false,
      });
    }
  });

  const hasData = periodAllInputs.length > 0;
  const overallAgg = hasData
    ? aggregateEntriesCapaian(periodAllInputs)
    : { capaian: 0, numeratorTotal: 0, denominatorTotal: 0, count: 0 };
  const avgCap = hasData ? parseFloat(overallAgg.capaian.toFixed(1)) : 0;

  let status: GrafikIndicatorEvaluation["status"] = "Belum Ada Data";
  let colorStatus: GrafikIndicatorEvaluation["colorStatus"] = "empty";

  if (hasData) {
    const evalRes = evaluateAchievementStatus(avgCap, rawTargetOverall, profile.reverse);
    status =
      evalRes.status === "Mendekati"
        ? "Mendekati Target"
        : evalRes.status === "Tidak Tercapai"
          ? "Belum Tercapai"
          : "Tercapai";
    colorStatus = evalRes.colorStatus;
  }

  const targetDisplay = formatTarget(
    profile.target,
    profile.measurement_unit,
    profile.reverse,
  );
  const opTargetText =
    targetDisplay || (isReverse ? `≤ ${parsedTargetOverall}%` : `≥ ${parsedTargetOverall}%`);
  const title = profile.indicator_title || "Indikator Mutu";

  const analysis = generateGrafikAnalysis({
    profile,
    periodMeta,
    monthlyCells,
    periodAllInputs,
    hasData,
    avgCap,
    targetNum: parsedTargetOverall,
    opTargetText,
    isReverse,
    status,
    numeratorTotal: overallAgg.numeratorTotal,
    denominatorTotal: overallAgg.denominatorTotal,
    inputCount: overallAgg.count,
  });

  return {
    no: index + 1,
    id: profile.id,
    name: title,
    category: normalizeCategory(profile.category),
    rawTargetStr: String(profile.target || ""),
    targetDisplay,
    target: parsedTargetOverall,
    unit: profile.measurement_unit || "Persen (%)",
    capaian: avgCap,
    capaianDisplay: hasData ? formatPercentText(avgCap) : "-",
    hasData,
    status,
    colorStatus,
    isReverse,
    monthlyCells,
    series,
    analisa: analysis.analisa,
    rekomendasiList: analysis.rekomendasiList,
    rtlItems: analysis.rtlItems,
    pdsa: analysis.pdsa,
    longPeriodName: periodMeta.longPeriodName,
  };
}
