import type { DataMutuPayload, IndicatorProfile } from "@/store/useStore";
import {
  INDONESIAN_MONTHS,
  aggregateEntriesCapaian,
  evaluateAchievementStatus,
  isReverseIndicatorTarget,
  normalizeCategory,
  parseIsoDateParts,
  parseNumericTarget,
} from "./mutuSync";

export interface PeriodFilterConfig {
  periodeMode: string; // "Bulanan" | "Triwulan" | "Semester" | "Tahunan"
  bulan: string; // "Januari" .. "Desember"
  triwulan: string; // "Triwulan 1" .. "Triwulan 4"
  semester: string; // "Semester 1" | "Semester 2"
  tahun: string; // e.g. "2026"
}

export function getAllowedMonthIndices(config: PeriodFilterConfig): number[] {
  if (config.periodeMode === "Bulanan") {
    const idx = INDONESIAN_MONTHS.indexOf(
      config.bulan as (typeof INDONESIAN_MONTHS)[number],
    );
    return idx >= 0 ? [idx] : [0];
  }
  if (config.periodeMode === "Triwulan") {
    if (config.triwulan === "Triwulan 1") return [0, 1, 2];
    if (config.triwulan === "Triwulan 2") return [3, 4, 5];
    if (config.triwulan === "Triwulan 3") return [6, 7, 8];
    if (config.triwulan === "Triwulan 4") return [9, 10, 11];
  }
  if (config.periodeMode === "Semester") {
    if (config.semester === "Semester 1") return [0, 1, 2, 3, 4, 5];
    if (config.semester === "Semester 2") return [6, 7, 8, 9, 10, 11];
  }
  return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
}

export function filterDataMutuByPeriod(
  dataMutuList: DataMutuPayload[],
  config: PeriodFilterConfig,
): DataMutuPayload[] {
  const allowedMonths = new Set(getAllowedMonthIndices(config));
  return dataMutuList.filter((d) => {
    const parts = parseIsoDateParts(d.tanggal);
    if (!parts) return false;
    if (String(parts.year) !== String(config.tahun)) return false;
    return allowedMonths.has(parts.monthIndex);
  });
}

export function formatPeriodDisplayLabel(
  config: PeriodFilterConfig,
  uppercase = false,
): string {
  let label = `Tahun ${config.tahun}`;
  if (config.periodeMode === "Bulanan") {
    label = `Bulan ${config.bulan} ${config.tahun}`;
  } else if (config.periodeMode === "Triwulan") {
    const twRoman = config.triwulan
      .replace("Triwulan 1", "Triwulan I")
      .replace("Triwulan 2", "Triwulan II")
      .replace("Triwulan 3", "Triwulan III")
      .replace("Triwulan 4", "Triwulan IV");
    label = `${twRoman} Tahun ${config.tahun}`;
  } else if (config.periodeMode === "Semester") {
    const semRoman = config.semester
      .replace("Semester 1", "Semester I")
      .replace("Semester 2", "Semester II");
    label = `${semRoman} Tahun ${config.tahun}`;
  }
  return uppercase ? label.toUpperCase() : label;
}

export function formatShortPeriodTag(config: PeriodFilterConfig): string {
  if (config.periodeMode === "Bulanan") {
    return `${config.bulan.slice(0, 3)} ${config.tahun}`;
  }
  if (config.periodeMode === "Triwulan") {
    const num = config.triwulan.replace(/\D/g, "") || "1";
    return `TW ${num} ${config.tahun}`;
  }
  if (config.periodeMode === "Semester") {
    const num = config.semester.replace(/\D/g, "") || "1";
    return `Sem ${num} ${config.tahun}`;
  }
  return `Tahun ${config.tahun}`;
}

export interface InmComparisonRow {
  no: number;
  id: string;
  name: string;
  category: string;
  target: string;
  targetNum: number;
  isReverse: boolean;
  // Current / Primary Period (e.g. 2026)
  capaian: string;
  capaianVal: number;
  hasData: boolean;
  status: "green" | "orange" | "red";
  // Baseline / Comparison Period (e.g. 2025)
  baseCapaian: string;
  baseCapaianVal: number;
  baseHasData: boolean;
  baseStatus: "green" | "orange" | "red";
  // Comparison Delta
  deltaVal: number;
  deltaFormatted: string;
  trendStatus: "improved" | "declined" | "unchanged" | "no_data";
  unit_id: string;
  tanggal: string;
}

export function buildInmComparisonRows(
  profiles: IndicatorProfile[],
  baseEntries: DataMutuPayload[],
  currEntries: DataMutuPayload[],
  formatTargetFn: (
    target?: string | number,
    unit?: string,
    reverse?: boolean,
  ) => string,
): InmComparisonRow[] {
  return profiles.map((item, index) => {
    const matchingCurr = currEntries.filter((d) => d.indikator_id === item.id);
    const matchingBase = baseEntries.filter((d) => d.indikator_id === item.id);

    const rawTarget =
      item.target || matchingCurr[0]?.target || matchingBase[0]?.target || 80;
    const isRev = isReverseIndicatorTarget(rawTarget, item.reverse);

    let currVal = 0;
    let currStatus: "green" | "orange" | "red" = "red";
    if (matchingCurr.length > 0) {
      const agg = aggregateEntriesCapaian(matchingCurr);
      currVal = agg.capaian;
      currStatus = evaluateAchievementStatus(
        currVal,
        rawTarget,
        item.reverse,
      ).colorStatus;
    }

    let baseVal = 0;
    let baseStatus: "green" | "orange" | "red" = "red";
    if (matchingBase.length > 0) {
      const agg = aggregateEntriesCapaian(matchingBase);
      baseVal = agg.capaian;
      baseStatus = evaluateAchievementStatus(
        baseVal,
        rawTarget,
        item.reverse,
      ).colorStatus;
    }

    const hasData = matchingCurr.length > 0;
    const baseHasData = matchingBase.length > 0;
    const deltaVal = Number((currVal - baseVal).toFixed(1));
    const sign = deltaVal > 0 ? "+" : "";
    const deltaFormatted =
      !hasData && !baseHasData ? "0%" : `${sign}${deltaVal.toFixed(1)}%`;

    let trendStatus: "improved" | "declined" | "unchanged" | "no_data" =
      "no_data";
    if (hasData || baseHasData) {
      if (Math.abs(deltaVal) < 0.05) {
        trendStatus = "unchanged";
      } else if (isRev) {
        trendStatus = deltaVal < 0 ? "improved" : "declined";
      } else {
        trendStatus = deltaVal > 0 ? "improved" : "declined";
      }
    }

    const uniqueUnits = Array.from(
      new Set(matchingCurr.map((e) => e.unit).filter(Boolean)),
    );

    return {
      no: index + 1,
      id: item.id,
      name: item.indicator_title,
      category: normalizeCategory(item.category),
      target: formatTargetFn(item.target, item.measurement_unit, item.reverse),
      targetNum: parseNumericTarget(item.target, isRev ? 0 : 80),
      isReverse: isRev,
      capaian: hasData ? `${currVal.toFixed(1)}%` : "0%",
      capaianVal: currVal,
      hasData,
      status: hasData ? currStatus : "red",
      baseCapaian: baseHasData ? `${baseVal.toFixed(1)}%` : "0%",
      baseCapaianVal: baseVal,
      baseHasData,
      baseStatus: baseHasData ? baseStatus : "red",
      deltaVal,
      deltaFormatted,
      trendStatus,
      unit_id: uniqueUnits.length > 0 ? uniqueUnits.join(", ") : "-",
      tanggal:
        matchingCurr.length > 0
          ? matchingCurr[matchingCurr.length - 1].tanggal
          : "-",
    };
  });
}

export interface ComparativeChartPoint {
  monthIndex: number;
  name: string;
  Capaian: number;
  CapaianPembanding: number;
  Target: number;
  hasCurr: boolean;
  hasBase: boolean;
  delta: number;
}

export function buildComparativeChartSeries(
  profile: IndicatorProfile | undefined,
  activeIndikatorId: string,
  baseEntries: DataMutuPayload[],
  currEntries: DataMutuPayload[],
  fallbackPeriodConfig?: PeriodFilterConfig,
): ComparativeChartPoint[] {
  const matchingCurr = currEntries.filter(
    (d) => d.indikator_id === activeIndikatorId,
  );
  const matchingBase = baseEntries.filter(
    (d) => d.indikator_id === activeIndikatorId,
  );

  const rawTarget =
    profile?.target ?? matchingCurr[0]?.target ?? matchingBase[0]?.target ?? 80;
  const isRev = isReverseIndicatorTarget(rawTarget, profile?.reverse);
  const numTarget = parseNumericTarget(rawTarget, isRev ? 0 : 80);

  if (fallbackPeriodConfig?.periodeMode === "Bulanan") {
    const cVal =
      matchingCurr.length > 0 ? aggregateEntriesCapaian(matchingCurr).capaian : 0;
    const bVal =
      matchingBase.length > 0 ? aggregateEntriesCapaian(matchingBase).capaian : 0;
    const cleanCurr = Number.isNaN(cVal) ? 0 : cVal;
    const cleanBase = Number.isNaN(bVal) ? 0 : bVal;
    const monthIdx = Math.max(
      0,
      INDONESIAN_MONTHS.indexOf(
        fallbackPeriodConfig.bulan as (typeof INDONESIAN_MONTHS)[number],
      ),
    );
    return [
      {
        monthIndex: monthIdx,
        name: fallbackPeriodConfig.bulan || "Januari",
        Capaian: cleanCurr,
        CapaianPembanding: cleanBase,
        Target: numTarget,
        hasCurr: matchingCurr.length > 0,
        hasBase: matchingBase.length > 0,
        delta: Number((cleanCurr - cleanBase).toFixed(2)),
      },
    ];
  }

  if (
    matchingCurr.length === 0 &&
    matchingBase.length === 0 &&
    !fallbackPeriodConfig
  ) {
    return [];
  }

  const currByMonth = new Map<number, DataMutuPayload[]>();
  matchingCurr.forEach((item) => {
    const parts = parseIsoDateParts(item.tanggal);
    if (!parts) return;
    const list = currByMonth.get(parts.monthIndex) || [];
    list.push(item);
    currByMonth.set(parts.monthIndex, list);
  });

  const baseByMonth = new Map<number, DataMutuPayload[]>();
  matchingBase.forEach((item) => {
    const parts = parseIsoDateParts(item.tanggal);
    if (!parts) return;
    const list = baseByMonth.get(parts.monthIndex) || [];
    list.push(item);
    baseByMonth.set(parts.monthIndex, list);
  });

  const fallbackMonths = fallbackPeriodConfig
    ? getAllowedMonthIndices(fallbackPeriodConfig)
    : [];

  const allMonths = Array.from(
    new Set([
      ...fallbackMonths,
      ...currByMonth.keys(),
      ...baseByMonth.keys(),
    ]),
  ).sort((a, b) => a - b);

  return allMonths.map((monthIdx) => {
    const cList = currByMonth.get(monthIdx) || [];
    const bList = baseByMonth.get(monthIdx) || [];
    const cVal = cList.length > 0 ? aggregateEntriesCapaian(cList).capaian : 0;
    const bVal = bList.length > 0 ? aggregateEntriesCapaian(bList).capaian : 0;
    const cleanCurr = Number.isNaN(cVal) ? 0 : cVal;
    const cleanBase = Number.isNaN(bVal) ? 0 : bVal;

    return {
      monthIndex: monthIdx,
      name:
        allMonths.length > 6
          ? (INDONESIAN_MONTHS[monthIdx] || "Januari").slice(0, 3)
          : INDONESIAN_MONTHS[monthIdx] || "Januari",
      Capaian: cleanCurr,
      CapaianPembanding: cleanBase,
      Target: numTarget,
      hasCurr: cList.length > 0,
      hasBase: bList.length > 0,
      delta: Number((cleanCurr - cleanBase).toFixed(2)),
    };
  });
}

export interface IkpCategoryComparisonItem {
  name: "KPC" | "KNC" | "KTC" | "KTD" | "Sentinel";
  label: string;
  color: string;
  baseVal: number;
  currVal: number;
  delta: number;
  basePct: string;
  currPct: string;
}

export interface IkpComparisonSummary {
  totalBase: number;
  totalCurr: number;
  totalDelta: number;
  items: IkpCategoryComparisonItem[];
}

const IKP_CATEGORIES = [
  {
    name: "KPC" as const,
    key: "kpc" as const,
    label: "Kondisi Potensial Cedera",
    color: "#10a37f",
  },
  {
    name: "KNC" as const,
    key: "knc" as const,
    label: "Kejadian Nyaris Cedera",
    color: "#3b82f6",
  },
  {
    name: "KTC" as const,
    key: "ktc" as const,
    label: "Kejadian Tidak Cedera",
    color: "#eab308",
  },
  {
    name: "KTD" as const,
    key: "ktd" as const,
    label: "Kejadian Tidak Diharapkan",
    color: "#f97316",
  },
  {
    name: "Sentinel" as const,
    key: "sentinel" as const,
    label: "Kejadian Sentinel",
    color: "#ef4444",
  },
];

export function buildIkpComparisonSummary(
  baseEntries: DataMutuPayload[],
  currEntries: DataMutuPayload[],
): IkpComparisonSummary {
  const baseIkp = baseEntries.filter((d) => d.kategori === "IKP");
  const currIkp = currEntries.filter((d) => d.kategori === "IKP");

  const rawCounts = IKP_CATEGORIES.map((cat) => {
    const baseVal = baseIkp.reduce(
      (sum, item) => sum + (Number(item[cat.key]) || 0),
      0,
    );
    const currVal = currIkp.reduce(
      (sum, item) => sum + (Number(item[cat.key]) || 0),
      0,
    );
    return {
      ...cat,
      baseVal,
      currVal,
      delta: currVal - baseVal,
    };
  });

  const totalBase = rawCounts.reduce((s, i) => s + i.baseVal, 0);
  const totalCurr = rawCounts.reduce((s, i) => s + i.currVal, 0);

  const items: IkpCategoryComparisonItem[] = rawCounts.map((item) => ({
    name: item.name,
    label: item.label,
    color: item.color,
    baseVal: item.baseVal,
    currVal: item.currVal,
    delta: item.delta,
    basePct:
      totalBase > 0 ? ((item.baseVal / totalBase) * 100).toFixed(0) : "0",
    currPct:
      totalCurr > 0 ? ((item.currVal / totalCurr) * 100).toFixed(0) : "0",
  }));

  return {
    totalBase,
    totalCurr,
    totalDelta: totalCurr - totalBase,
    items,
  };
}
