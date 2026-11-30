import test from "node:test";
import assert from "node:assert/strict";
import {
  resolveGrafikPeriodMeta,
  sortAndFilterGrafikProfiles,
  buildGrafikIndicatorEvaluation,
} from "./grafikHelpers";
import type { DataMutuPayload, IndicatorProfile } from "@/store/useStore";

test("resolveGrafikPeriodMeta maps Triwulan I, Semester II, and Tahunan months accurately", () => {
  const tw1 = resolveGrafikPeriodMeta({
    periodeMode: "Triwulan",
    selectedBulan: "Januari",
    selectedTriwulan: "1",
    selectedSemester: "1",
    selectedTahun: "2026",
  });
  assert.deepEqual(tw1.months, ["Januari", "Februari", "Maret"]);
  assert.deepEqual(tw1.shortMonths, ["Jan", "Feb", "Mar"]);
  assert.equal(tw1.longPeriodName, "Triwulan I Tahun 2026");

  const sem2 = resolveGrafikPeriodMeta({
    periodeMode: "Semester",
    selectedBulan: "Januari",
    selectedTriwulan: "1",
    selectedSemester: "2",
    selectedTahun: "2026",
  });
  assert.deepEqual(sem2.months, [
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ]);

  const tahunan = resolveGrafikPeriodMeta({
    periodeMode: "Tahunan",
    selectedBulan: "Januari",
    selectedTriwulan: "1",
    selectedSemester: "1",
    selectedTahun: "2026",
  });
  assert.equal(tahunan.months.length, 12);
});

test("buildGrafikIndicatorEvaluation computes monthly cells, Analisa, Rekomendasi, RTL, and PDSA", () => {
  const profile = {
    id: "inm-hh-1",
    category: "INM",
    indicator_title: "Kepatuhan Kebersihan Tangan",
    target: "≥ 85%",
    measurement_unit: "Persen (%)",
    reverse: false,
    person_responsible: "Komite PPI",
  } as unknown as IndicatorProfile;

  const sampleInputs: DataMutuPayload[] = [
    {
      id: "i1",
      tanggal: "2026-01-12",
      kategori: "INM",
      unit: "IGD",
      indikator_id: "inm-hh-1",
      indikator_name: "Kepatuhan Kebersihan Tangan",
      numerator: 80,
      denominator: 100,
      capaian: 80,
      target: "≥ 85%",
    },
    {
      id: "i2",
      tanggal: "2026-02-14",
      kategori: "INM",
      unit: "IGD",
      indikator_id: "inm-hh-1",
      indikator_name: "Kepatuhan Kebersihan Tangan",
      numerator: 90,
      denominator: 100,
      capaian: 90,
      target: "≥ 85%",
    },
  ];

  const periodMeta = resolveGrafikPeriodMeta({
    periodeMode: "Triwulan",
    selectedBulan: "Januari",
    selectedTriwulan: "1",
    selectedSemester: "1",
    selectedTahun: "2026",
  });

  const evalRow = buildGrafikIndicatorEvaluation({
    profile,
    index: 0,
    periodMeta,
    dataMutuList: sampleInputs,
    selectedTahun: "2026",
  });

  assert.equal(evalRow.monthlyCells.length, 3);
  assert.equal(evalRow.monthlyCells[0].displayValue, "80%");
  assert.equal(evalRow.monthlyCells[0].colorStatus, "orange");
  assert.equal(evalRow.monthlyCells[1].displayValue, "90%");
  assert.equal(evalRow.monthlyCells[1].colorStatus, "green");
  assert.equal(evalRow.monthlyCells[2].displayValue, "-");
  assert.equal(evalRow.monthlyCells[2].colorStatus, "empty");
  assert.equal(evalRow.capaianDisplay, "85%");
  assert.equal(evalRow.status, "Tercapai");
  assert.ok(evalRow.analisa.includes("Triwulan I Tahun 2026"));
  assert.ok(evalRow.rekomendasiList.length >= 3);
  assert.ok(evalRow.rtlItems.length >= 2);
  assert.ok(evalRow.pdsa.plan.length > 0 && evalRow.pdsa.action.length > 0);

  const sorted = sortAndFilterGrafikProfiles(
    [
      { ...profile, id: "p-apd", indicator_title: "Kepatuhan Penggunaan APD" },
      profile,
    ],
    "INM",
  );
  assert.equal(sorted[0].indicator_title, "Kepatuhan Kebersihan Tangan");
});
