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

test("buildGrafikIndicatorEvaluation generates deep real-time, standards-referenced Analisa, 4 Rekomendasi, 4 RTL, and PDSA", () => {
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
      unit: "Rawat Inap",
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

  // Long-form authoritative narrative checks
  assert.ok(evalRow.analisa.length >= 450, "Analisa should be a substantive narrative paragraph");
  assert.ok(evalRow.analisa.includes("Triwulan I Tahun 2026"));
  assert.ok(evalRow.analisa.includes("Permenkes RI No. 30 Tahun 2022"));
  assert.ok(evalRow.analisa.includes("170 terhadap 200"));
  assert.ok(evalRow.analisa.includes("Rawat Inap"));
  assert.ok(evalRow.analisa.includes("IGD"));
  assert.ok(evalRow.analisa.includes("Maret"));

  // 4 concrete Rekomendasi & 4 concrete RTL items
  assert.equal(evalRow.rekomendasiList.length, 4);
  assert.equal(evalRow.rtlItems.length, 4);
  assert.ok(evalRow.rekomendasiList.every((r) => r.length >= 60));
  assert.ok(evalRow.rtlItems.every((rtl) => rtl.kegiatan.length >= 45 && rtl.pic.length > 0 && rtl.targetWaktu.length > 0));

  // Canonical bullet-point PDSA (5 Plan, 3 Do, 3 Study, 3 Action) grounded in real-time metrics
  assert.equal(evalRow.pdsa.planPoints.length, 5);
  assert.equal(evalRow.pdsa.doPoints.length, 3);
  assert.equal(evalRow.pdsa.studyPoints.length, 3);
  assert.equal(evalRow.pdsa.actionPoints.length, 3);
  assert.ok(evalRow.pdsa.planPoints[0].startsWith("Identifikasi Masalah:"));
  assert.ok(evalRow.pdsa.planPoints[1].startsWith("Pengumpulan Data:"));
  assert.ok(evalRow.pdsa.planPoints[2].startsWith("Analisis Data:"));
  assert.ok(evalRow.pdsa.planPoints[3].startsWith("Penetapan Tujuan:"));
  assert.ok(evalRow.pdsa.planPoints[4].startsWith("Perencanaan Tindakan:"));
  assert.ok(evalRow.pdsa.doPoints[0].startsWith("Pelaksanaan Rencana:"));
  assert.ok(evalRow.pdsa.doPoints[1].startsWith("Pelatihan dan Sosialisasi:"));
  assert.ok(evalRow.pdsa.doPoints[2].startsWith("Pengumpulan Data:"));
  assert.ok(evalRow.pdsa.studyPoints[0].startsWith("Evaluasi Hasil:"));
  assert.ok(evalRow.pdsa.studyPoints[1].startsWith("Analisis Mendalam:"));
  assert.ok(evalRow.pdsa.studyPoints[2].startsWith("Identifikasi Kesenjangan:"));
  assert.ok(evalRow.pdsa.actionPoints[0].startsWith("Tindakan Korektif:"));
  assert.ok(evalRow.pdsa.actionPoints[1].startsWith("Standarisasi Perbaikan:"));
  assert.ok(evalRow.pdsa.actionPoints[2].startsWith("Perencanaan Siklus Berikutnya:"));
  assert.ok(evalRow.pdsa.study.includes("170 dari 200"));
  assert.ok(evalRow.pdsa.study.includes("Rawat Inap") && evalRow.pdsa.study.includes("IGD"));
  assert.ok(evalRow.pdsa.action.includes("85%"));

  const sorted = sortAndFilterGrafikProfiles(
    [
      { ...profile, id: "p-apd", indicator_title: "Kepatuhan Penggunaan APD" },
      profile,
    ],
    "INM",
  );
  assert.equal(sorted[0].indicator_title, "Kepatuhan Kebersihan Tangan");
});

test("buildGrafikIndicatorEvaluation accurately handles reverse indicators, sanitasi standards, and empty data states", () => {
  const periodMeta = resolveGrafikPeriodMeta({
    periodeMode: "Triwulan",
    selectedBulan: "Oktober",
    selectedTriwulan: "4",
    selectedSemester: "2",
    selectedTahun: "2026",
  });

  // 1. Reverse indicator (Penundaan Operasi Elektif < 5%) exceeding threshold
  const reverseProfile = {
    id: "inm-op-6",
    category: "INM",
    indicator_title: "Penundaan Operasi Elektif",
    target: "< 5%",
    measurement_unit: "Persen (%)",
    reverse: true,
    person_responsible: "Kepala IBS",
  } as unknown as IndicatorProfile;

  const reverseInputs: DataMutuPayload[] = [
    {
      id: "r1",
      tanggal: "2026-10-10",
      kategori: "INM",
      unit: "IBS",
      indikator_id: "inm-op-6",
      numerator: 3,
      denominator: 50,
      capaian: 6,
      target: "< 5%",
    },
    {
      id: "r2",
      tanggal: "2026-11-15",
      kategori: "INM",
      unit: "IBS",
      indikator_id: "inm-op-6",
      numerator: 5,
      denominator: 50,
      capaian: 10,
      target: "< 5%",
    },
  ];

  const reverseEval = buildGrafikIndicatorEvaluation({
    profile: reverseProfile,
    index: 5,
    periodMeta,
    dataMutuList: reverseInputs,
    selectedTahun: "2026",
  });

  assert.equal(reverseEval.isReverse, true);
  assert.equal(reverseEval.status, "Mendekati Target");
  assert.ok(reverseEval.analisa.includes("di atas ambang batas maksimum"));
  assert.ok(reverseEval.analisa.includes("Permenkes RI No. 30 Tahun 2022"));
  assert.equal(reverseEval.rekomendasiList.length, 4);
  assert.equal(reverseEval.rtlItems.length, 4);
  assert.equal(reverseEval.pdsa.planPoints.length, 5);
  assert.equal(reverseEval.pdsa.actionPoints.length, 3);
  assert.ok(reverseEval.pdsa.actionPoints[0].startsWith("Tindakan Korektif:"));

  // 2. Sanitasi / Air Bersih indicator cites Permenkes No. 2 Tahun 2023
  const sanitasiProfile = {
    id: "imp-air-1",
    category: "IMP-Unit",
    indicator_title: "Kualitas Air Bersih dan Air Minum",
    target: "100%",
    measurement_unit: "Persen (%)",
    reverse: false,
    person_responsible: "Unit Kesling",
  } as unknown as IndicatorProfile;

  const sanitasiEval = buildGrafikIndicatorEvaluation({
    profile: sanitasiProfile,
    index: 0,
    periodMeta,
    dataMutuList: [
      {
        id: "s1",
        tanggal: "2026-10-20",
        kategori: "IMP-Unit",
        unit: "Air RO Lab",
        indikator_id: "imp-air-1",
        numerator: 10,
        denominator: 10,
        capaian: 100,
        target: "100%",
      },
      {
        id: "s2",
        tanggal: "2026-11-20",
        kategori: "IMP-Unit",
        unit: "Sumur Artesis",
        indikator_id: "imp-air-1",
        numerator: 8,
        denominator: 10,
        capaian: 80,
        target: "100%",
      },
    ],
    selectedTahun: "2026",
  });

  assert.ok(sanitasiEval.analisa.includes("Permenkes RI No. 2 Tahun 2023"));
  assert.ok(sanitasiEval.analisa.includes("Air RO Lab"));
  assert.ok(sanitasiEval.analisa.includes("Sumur Artesis"));
  assert.equal(sanitasiEval.rekomendasiList.length, 4);
  assert.equal(sanitasiEval.rtlItems.length, 4);
  assert.ok(sanitasiEval.pdsa.do.includes("klor"));
  assert.ok(sanitasiEval.pdsa.study.includes("Air RO Lab"));

  // 3. Empty data state still cites exact regulatory standard and NEVER prints misleading "0%" in Study
  const emptyEval = buildGrafikIndicatorEvaluation({
    profile: reverseProfile,
    index: 0,
    periodMeta,
    dataMutuList: [],
    selectedTahun: "2026",
  });
  assert.equal(emptyEval.hasData, false);
  assert.equal(emptyEval.status, "Belum Ada Data");
  assert.ok(emptyEval.analisa.includes("Permenkes RI No. 30 Tahun 2022"));
  assert.ok(emptyEval.analisa.includes("Kepala IBS"));
  assert.equal(emptyEval.rekomendasiList.length, 4);
  assert.equal(emptyEval.rtlItems.length, 4);
  assert.equal(emptyEval.pdsa.planPoints.length, 5);
  assert.equal(emptyEval.pdsa.doPoints.length, 3);
  assert.equal(emptyEval.pdsa.studyPoints.length, 3);
  assert.equal(emptyEval.pdsa.actionPoints.length, 3);
  assert.ok(!emptyEval.pdsa.study.includes("0%"), "Empty PDSA Study must not display misleading 0%");
  assert.ok(emptyEval.pdsa.study.includes("belum terinput"));
});
