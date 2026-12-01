import test from "node:test";
import assert from "node:assert/strict";
import {
  buildPeriodMeta,
  buildOfficialReportModel,
} from "../laporan/laporanAggregation";
import { DEFAULT_RAWAT_INAP_STATS } from "../laporan/RiskRegisterDefaults";
import { SEED_RAPAT_RECORDS } from "./rapatUtils";
import {
  buildRapatPresentationDeck,
  buildPptxFileName,
} from "./rapatPresentationBuilder";
import { generateRapatPptxBuffer } from "../../lib/rapatPptxGenerator";

test("buildRapatPresentationDeck merges Slide 4 & 5 into an integrated INM comparison table synced with Dashboard math", () => {
  const period = buildPeriodMeta({
    periode: "Triwulan",
    bulan: "0",
    triwulan: "1",
    semester: "1",
    tahun: "2026",
  });

  const sampleInputs = [
    // 2025 baseline (Triwulan 1 2025)
    {
      id: "inp-prev-1",
      tanggal: "2025-02-15",
      kategori: "INM",
      unit: "IGD",
      indikator_id: "b70cbe3a-67a6-42fc-8e4a-b530c3a649fb",
      indikator_name: "Kepatuhan kebersihan tangan",
      numerator: 80,
      denominator: 100,
      capaian: 80,
      target: "≥ 85%",
    },
    {
      id: "inp-prev-6",
      tanggal: "2025-02-20",
      kategori: "INM",
      unit: "IBS",
      indikator_id: "penundaan-elektif",
      indikator_name: "Penundaan operasi elektif",
      numerator: 6,
      denominator: 100,
      capaian: 6,
      target: "< 5%",
    },
    // 2026 current (Triwulan 1 2026)
    {
      id: "inp-1",
      tanggal: "2026-02-15",
      kategori: "INM",
      unit: "IGD",
      indikator_id: "b70cbe3a-67a6-42fc-8e4a-b530c3a649fb",
      indikator_name: "Kepatuhan kebersihan tangan",
      numerator: 90,
      denominator: 100,
      capaian: 90,
      target: "≥ 85%",
    },
    {
      id: "inp-2",
      tanggal: "2026-03-10",
      kategori: "INM",
      unit: "IGD",
      indikator_id: "58023206-fad4-46cc-8e39-ab28b8ea2ff8",
      indikator_name: "Kepatuhan penggunaan alat pelindung diri (APD)",
      numerator: 96,
      denominator: 100,
      capaian: 96,
      target: "100%",
    },
    {
      id: "inp-6",
      tanggal: "2026-03-12",
      kategori: "INM",
      unit: "IBS",
      indikator_id: "penundaan-elektif",
      indikator_name: "Penundaan operasi elektif",
      numerator: 2,
      denominator: 100,
      capaian: 2,
      target: "< 5%",
    },
  ];

  const reportModel = buildOfficialReportModel({
    period,
    dataMutuList: sampleInputs as never[],
    indicatorProfiles: [],
    rawatInapStats: DEFAULT_RAWAT_INAP_STATS,
    liveRiskRecords: [],
    surveiBudayaRows: [],
    aiNarratives: {},
  });

  const deck = buildRapatPresentationDeck({
    reportModel,
    rapatRecord: SEED_RAPAT_RECORDS[1],
    dataMutuList: sampleInputs as never[],
  });

  assert.ok(deck.slides.length >= 33, `Expected >=33 slides, got ${deck.slides.length}`);
  assert.equal(deck.slides[0].kind, "cover");
  assert.equal(deck.slides[1].kind, "pejuang_mutu");
  assert.equal(deck.slides[2].kind, "inm_overview");
  assert.equal(deck.slides[3].kind, "inm_table_comparison");
  assert.equal(deck.slides[4].kind, "inm_detail");
  assert.equal(deck.inmComparisonTable.length, 13);
  assert.equal(deck.inmDetails.length, 13);
  assert.equal(deck.impRsDetails.length, 9);
  assert.equal(deck.slides[deck.slides.length - 1].kind, "closing");
  assert.equal(deck.meta.periodKey, "Triwulan_1_2026");

  // INM 1: 80% (TW 1 2025) -> 90% (TW 1 2026) => +10%, improved, Tercapai
  const inm1 = deck.inmComparisonTable[0];
  assert.equal(inm1.baseCapaianText, "80%");
  assert.equal(inm1.currCapaianText, "90%");
  assert.equal(inm1.deltaFormatted, "+10%");
  assert.equal(inm1.trendStatus, "improved");
  assert.equal(inm1.currStatus, "Tercapai");

  // INM 2: Belum Input (2025) -> 96% (2026) => Belum Tercapai (target 100%)
  const inm2 = deck.inmComparisonTable[1];
  assert.equal(inm2.baseCapaianText, "Belum Input");
  assert.equal(inm2.currCapaianText, "96%");
  assert.equal(inm2.currStatus, "Belum Tercapai");

  // INM 6 (Reverse target < 5%): 6% (2025) -> 2% (2026) => -4% is IMPROVED and Tercapai!
  const inm6 = deck.inmComparisonTable[5];
  assert.equal(inm6.baseCapaianText, "6%");
  assert.equal(inm6.currCapaianText, "2%");
  assert.equal(inm6.deltaFormatted, "-4%");
  assert.equal(inm6.trendStatus, "improved");
  assert.equal(inm6.currStatus, "Tercapai");

  // Comparison summary counts match
  assert.equal(deck.inmComparisonSummary.baseShortTag, "TW 1 2025");
  assert.equal(deck.inmComparisonSummary.currShortTag, "TW 1 2026");
  assert.equal(deck.inmComparisonSummary.currTercapai, 2);
  assert.equal(deck.inmComparisonSummary.improved, 3);

  assert.equal(
    buildPptxFileName(period.periodKey, "Triwulan"),
    "Presentasi_Capaian_Mutu_Triwulan_1_2026_Triwulan_RSUD_Al_Mulk.pptx",
  );
});

test("generateRapatPptxBuffer creates a valid OpenXML PPTX archive with merged comparison slide", async () => {
  const period = buildPeriodMeta({
    periode: "Semester",
    bulan: "0",
    triwulan: "1",
    semester: "1",
    tahun: "2026",
  });

  const reportModel = buildOfficialReportModel({
    period,
    dataMutuList: [],
    indicatorProfiles: [],
    rawatInapStats: DEFAULT_RAWAT_INAP_STATS,
    liveRiskRecords: [],
    surveiBudayaRows: [],
    aiNarratives: {},
  });

  const deck = buildRapatPresentationDeck({
    reportModel,
    rapatRecord: SEED_RAPAT_RECORDS[0],
  });

  const buffer = await generateRapatPptxBuffer(deck);
  assert.ok(buffer.length > 50000, "PPTX buffer should be > 50 KB");
  // OpenXML .pptx files are ZIP archives starting with PK\x03\x04
  assert.equal(buffer[0], 0x50);
  assert.equal(buffer[1], 0x4b);
  assert.equal(buffer[2], 0x03);
  assert.equal(buffer[3], 0x04);
  const contentStr = buffer.toString("latin1");
  assert.ok(contentStr.includes("ppt/slides/slide30.xml"), "Should contain official multi-slide deck");
});
