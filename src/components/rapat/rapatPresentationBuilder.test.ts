import test from "node:test";
import assert from "node:assert/strict";
import {
  buildPeriodMeta,
  buildOfficialReportModel,
} from "../laporan/laporanAggregation";
import { DEFAULT_RAWAT_INAP_STATS } from "../laporan/RiskRegisterDefaults";
import { SEED_RAPAT_RECORDS, DEFAULT_DIREKTUR_NAME } from "./rapatUtils";
import {
  buildRapatPresentationDeck,
  buildPptxFileName,
} from "./rapatPresentationBuilder";
import { generateRapatPptxBuffer } from "../../lib/rapatPptxGenerator";

test("buildRapatPresentationDeck generates 10 period-synced slides from live hospital data", () => {
  const period = buildPeriodMeta({
    periode: "Triwulan",
    bulan: "0",
    triwulan: "1",
    semester: "1",
    tahun: "2026",
  });

  const sampleInputs = [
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
  ];

  const reportModel = buildOfficialReportModel({
    period,
    dataMutuList: sampleInputs as never[],
    indicatorProfiles: [],
    rawatInapStats: DEFAULT_RAWAT_INAP_STATS,
    liveRiskRecords: [],
    surveiBudayaRows: [],
  });

  const deck = buildRapatPresentationDeck({
    reportModel,
    rapatRecord: SEED_RAPAT_RECORDS[1],
  });

  assert.equal(deck.slides.length, 10);
  assert.equal(deck.meta.periodKey, "Triwulan_1_2026");
  assert.equal(deck.meta.direkturNama, DEFAULT_DIREKTUR_NAME);
  assert.equal(deck.inmPart1.length, 7);
  assert.equal(deck.inmPart2.length, 6);
  assert.equal(deck.inmPart1[0].capaianText, "90%");
  assert.equal(deck.inmPart1[0].status, "Tercapai");
  assert.equal(deck.inmPart1[1].capaianText, "96%");
  assert.equal(deck.inmPart1[1].status, "Belum Tercapai");
  assert.equal(
    buildPptxFileName(period.periodKey, "Triwulan"),
    "Presentasi_Capaian_Mutu_Triwulan_1_2026_Triwulan_RSUD_Al_Mulk.pptx",
  );
});

test("generateRapatPptxBuffer creates a valid OpenXML PPTX archive", async () => {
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
  });

  const deck = buildRapatPresentationDeck({
    reportModel,
    rapatRecord: SEED_RAPAT_RECORDS[0],
  });

  const buffer = await generateRapatPptxBuffer(deck);
  assert.ok(buffer.length > 20000, "PPTX buffer should be > 20 KB");
  // OpenXML .pptx files are ZIP archives starting with PK\x03\x04
  assert.equal(buffer[0], 0x50);
  assert.equal(buffer[1], 0x4b);
  assert.equal(buffer[2], 0x03);
  assert.equal(buffer[3], 0x04);
  const contentStr = buffer.toString("latin1");
  assert.ok(contentStr.includes("ppt/slides/slide10.xml"), "Should contain 10 slides");
});
