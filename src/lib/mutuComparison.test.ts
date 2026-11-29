import test from "node:test";
import assert from "node:assert/strict";
import {
  buildComparativeChartSeries,
  buildIkpComparisonSummary,
  buildInmComparisonRows,
  filterDataMutuByPeriod,
  formatPeriodDisplayLabel,
} from "./mutuComparison";
import type { DataMutuPayload, IndicatorProfile } from "@/store/useStore";

const mockProfiles: IndicatorProfile[] = [
  {
    id: "ind-1",
    category: "INM",
    indicator_title: "Kepatuhan Kebersihan Tangan",
    target: "85",
    measurement_unit: "%",
    reverse: false,
  } as IndicatorProfile,
  {
    id: "ind-2",
    category: "INM",
    indicator_title: "Kepatuhan Upaya Pencegahan Risiko Pasien Jatuh",
    target: "100",
    measurement_unit: "%",
    reverse: false,
  } as IndicatorProfile,
];

const mockEntries: DataMutuPayload[] = [
  {
    id: "e-2025-11",
    indikator_id: "ind-1",
    kategori: "INM",
    unit: "IGD",
    tanggal: "2025-11-10",
    numerator: 80,
    denominator: 100,
    capaian: 80,
    target: 85,
  },
  {
    id: "e-2026-11",
    indikator_id: "ind-1",
    kategori: "INM",
    unit: "IGD",
    tanggal: "2026-11-15",
    numerator: 92,
    denominator: 100,
    capaian: 92,
    target: 85,
  },
  {
    id: "ikp-2025-11",
    indikator_id: "ikp",
    kategori: "IKP",
    unit: "IGD",
    tanggal: "2025-11-12",
    capaian: 0,
    target: 0,
    kpc: 4,
    knc: 2,
    ktc: 1,
    ktd: 0,
    sentinel: 0,
  },
  {
    id: "ikp-2026-11",
    indikator_id: "ikp",
    kategori: "IKP",
    unit: "IGD",
    tanggal: "2026-11-20",
    capaian: 0,
    target: 0,
    kpc: 2,
    knc: 1,
    ktc: 0,
    ktd: 0,
    sentinel: 0,
  },
];

test("filterDataMutuByPeriod filters accurately across Bulanan, Triwulan, Semester, and Tahunan", () => {
  const nov2025 = filterDataMutuByPeriod(mockEntries, {
    periodeMode: "Bulanan",
    bulan: "November",
    triwulan: "Triwulan 4",
    semester: "Semester 2",
    tahun: "2025",
  });
  assert.equal(nov2025.length, 2);

  const tw4_2026 = filterDataMutuByPeriod(mockEntries, {
    periodeMode: "Triwulan",
    bulan: "November",
    triwulan: "Triwulan 4",
    semester: "Semester 2",
    tahun: "2026",
  });
  assert.equal(tw4_2026.length, 2);

  const sem1_2026 = filterDataMutuByPeriod(mockEntries, {
    periodeMode: "Semester",
    bulan: "November",
    triwulan: "Triwulan 4",
    semester: "Semester 1",
    tahun: "2026",
  });
  assert.equal(sem1_2026.length, 0);
});

test("buildInmComparisonRows computes baseline vs current capaian, delta, and trend status", () => {
  const base2025 = filterDataMutuByPeriod(mockEntries, {
    periodeMode: "Tahunan",
    bulan: "November",
    triwulan: "Triwulan 4",
    semester: "Semester 2",
    tahun: "2025",
  });
  const curr2026 = filterDataMutuByPeriod(mockEntries, {
    periodeMode: "Tahunan",
    bulan: "November",
    triwulan: "Triwulan 4",
    semester: "Semester 2",
    tahun: "2026",
  });

  const rows = buildInmComparisonRows(
    mockProfiles,
    base2025,
    curr2026,
    (t) => `≥${t}%`,
  );

  assert.equal(rows.length, 2);
  assert.equal(rows[0].baseCapaian, "80.0%");
  assert.equal(rows[0].capaian, "92.0%");
  assert.equal(rows[0].deltaVal, 12);
  assert.equal(rows[0].deltaFormatted, "+12.0%");
  assert.equal(rows[0].trendStatus, "improved");
  assert.equal(rows[0].baseStatus, "orange");
  assert.equal(rows[0].status, "green");
});

test("buildComparativeChartSeries aligns monthly comparison series for 2025 vs 2026", () => {
  const base2025 = mockEntries.filter((e) => e.tanggal.startsWith("2025"));
  const curr2026 = mockEntries.filter((e) => e.tanggal.startsWith("2026"));

  const series = buildComparativeChartSeries(
    mockProfiles[0],
    "ind-1",
    base2025,
    curr2026,
  );
  assert.equal(series.length, 1);
  assert.equal(series[0].name, "November");
  assert.equal(series[0].CapaianPembanding, 80);
  assert.equal(series[0].Capaian, 92);
  assert.equal(series[0].delta, 12);
});

test("buildIkpComparisonSummary aggregates IKP counts and deltas across periods", () => {
  const base2025 = mockEntries.filter((e) => e.tanggal.startsWith("2025"));
  const curr2026 = mockEntries.filter((e) => e.tanggal.startsWith("2026"));

  const ikpComp = buildIkpComparisonSummary(base2025, curr2026);
  assert.equal(ikpComp.totalBase, 7);
  assert.equal(ikpComp.totalCurr, 3);
  assert.equal(ikpComp.totalDelta, -4);
  const kpcItem = ikpComp.items.find((i) => i.name === "KPC");
  assert.equal(kpcItem?.baseVal, 4);
  assert.equal(kpcItem?.currVal, 2);
  assert.equal(kpcItem?.delta, -2);
});

test("formatPeriodDisplayLabel formats Bulanan, Triwulan, Semester, and Tahunan labels", () => {
  assert.equal(
    formatPeriodDisplayLabel({
      periodeMode: "Triwulan",
      bulan: "Januari",
      triwulan: "Triwulan 3",
      semester: "Semester 2",
      tahun: "2025",
    }),
    "Triwulan III Tahun 2025",
  );
});
