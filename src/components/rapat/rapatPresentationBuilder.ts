import {
  OfficialReportModel,
  fmtPct,
  INM_13_SPECS,
  parseTargetNumber,
  isReverseTarget,
  evaluateTargetMet,
} from "../laporan/laporanAggregation";
import { DataMutuPayload } from "@/store/useStore";
import {
  RapatKoordinasiRecord,
  formatIndonesianDateWithDay,
} from "./rapatUtils";

export interface PresentationKpiCard {
  label: string;
  valueText: string;
  sublabel: string;
  tone: "emerald" | "blue" | "amber" | "rose" | "slate";
}

export interface PresentationIndicatorRow {
  code: string;
  title: string;
  target: string;
  capaianText: string;
  capaianNum: number | null;
  targetNum: number;
  status: "Tercapai" | "Belum Tercapai" | "Belum Ada Data";
}

export interface PresentationPdsaBlock {
  plan: string[];
  do: string[];
  study: string[];
  action: string[];
}

export interface PresentationInmDetailSlideData {
  index: number; // 0..12
  key: string;
  code: string;
  title: string;
  targetText: string;
  targetNum: number;
  reverse: boolean;
  monthLabels: string[];
  monthValues: Array<number | null>;
  avgText: string;
  avgNum: number | null;
  isMet: boolean | null;
  hasData: boolean;
  analisa: string;
  pdsa: PresentationPdsaBlock;
}

export interface PresentationImpRsDetailSlideData {
  index: number; // 0..8
  key: string;
  groupNumber: number;
  groupTitle: string;
  letterPrefix: string; // "a." .. "f." or ""
  subTitle: string;
  targetText: string;
  targetNum: number;
  reverse: boolean;
  monthLabels: string[];
  monthValues: Array<number | null>;
  avgText: string;
  avgNum: number | null;
  isMet: boolean | null;
  hasData: boolean;
  analisa: string;
  tindakLanjut: string[];
}

export interface PresentationImpUnitRow {
  no: number;
  title: string;
  standar: string;
  capaianText: string;
  isMet: boolean | null;
  hasData: boolean;
  keterangan: string;
}

export interface PresentationSpmCluster {
  domainTitle: string;
  total: number;
  measured: number;
  met: number;
  pctText: string;
  pctNum: number;
  highlightUnmet: string[];
}

export interface PresentationHaisRow {
  nama: string;
  standar: string;
  prevVal: string;
  avg: string;
}

export interface PresentationIkpCount {
  jenis: string;
  jumlah: number;
  colorHex: string;
}

export interface PresentationRiskItem {
  no: number;
  pernyataan: string;
  unit: string;
  skor: string;
  kontrol: string;
}

export type PresentationSlideKind =
  | "cover"
  | "pejuang_mutu"
  | "inm_overview"
  | "inm_table_prev"
  | "inm_table_curr"
  | "inm_detail"
  | "kemenkes_inm"
  | "imprs_cover"
  | "imprs_table_1"
  | "imprs_table_2"
  | "imprs_detail"
  | "imprs_fmea"
  | "imp_unit_table"
  | "ikp_monitoring"
  | "alur_ikp"
  | "closing";

export interface PresentationSlideMeta {
  index: number; // 1..N
  id: string;
  kind: PresentationSlideKind;
  refIndex?: number; // index into inmDetails, impRsDetails, or impUnitChunks
  navTitle: string;
  title: string;
  subtitle: string;
  speakerNotes: string;
}

export interface PresentationDeckPayload {
  meta: {
    hospitalName: string;
    hospitalSubtitle: string;
    meetingTitle: string;
    meetingCategory: string;
    meetingDateFormatted: string;
    meetingLocation: string;
    meetingTime: string;
    periodTitle: string;
    prevPeriodTitle: string;
    periodRange: string;
    periodBanner: string;
    periodKey: string;
    direkturNama: string;
    direkturNip: string;
    pimpinanNama: string;
    notulisNama: string;
    fileName: string;
  };
  agendaItems: string[];
  executiveKpis: PresentationKpiCard[];
  executiveHighlights: string[];
  inmPart1: PresentationIndicatorRow[];
  inmPart2: PresentationIndicatorRow[];
  inmPrevTable: PresentationIndicatorRow[];
  inmCurrTable: PresentationIndicatorRow[];
  inmDetails: PresentationInmDetailSlideData[];
  inmSummary: {
    met: number;
    measured: number;
    total: number;
    pctText: string;
    unmetTitles: string[];
    monthLabels: string[];
  };
  impRsRows: PresentationIndicatorRow[];
  impRsDetails: PresentationImpRsDetailSlideData[];
  impRsSummary: {
    met: number;
    measured: number;
    total: number;
    pctText: string;
  };
  impUnitChunks: PresentationImpUnitRow[][];
  impUnitSummary: {
    met: number;
    unmet: number;
    total: number;
    pctText: string;
    priorityRows: PresentationIndicatorRow[];
    topMetRows: PresentationIndicatorRow[];
  };
  ppiSummary: {
    hhCurrText: string;
    hhCurrNum: number | null;
    hhPrevText: string;
    hhDokterText: string;
    apdCurrText: string;
    apdCurrNum: number | null;
    apdPrevText: string;
    haisRows: PresentationHaisRow[];
    analisaSingkat: string;
  };
  spmClusters: PresentationSpmCluster[];
  spmSummary: {
    total: number;
    measured: number;
    met: number;
    pctText: string;
    unmetTitles: string[];
  };
  cpAndRanap: {
    cpAvgText: string;
    cpTargetText: string;
    cpStatus: "Tercapai" | "Belum Tercapai" | "Belum Ada Data";
    ranapHighlights: Array<{ label: string; value: string; standar: string }>;
  };
  safetyAndRisk: {
    ikpTotal: number;
    ikpCounts: PresentationIkpCount[];
    ikpAnalisa: string;
    incidentDetails: {
      knc: string[];
      ktc: string[];
      ktd: string[];
      kpc: string[];
      sentinel: string[];
    };
    budayaScoreText: string;
    priorityRisks: PresentationRiskItem[];
  };
  recommendations: {
    autoSystemActions: string[];
    meetingRecommendations: string[];
  };
  slides: PresentationSlideMeta[];
}

export function buildPptxFileName(periodKey: string, meetingCategory: string): string {
  const safePeriod = (periodKey || "Periode").replace(/[^a-zA-Z0-9_-]+/g, "_");
  const safeCat = (meetingCategory || "Rapat").replace(/[^a-zA-Z0-9_-]+/g, "_");
  return `Presentasi_Capaian_Mutu_${safePeriod}_${safeCat}_RSUD_Al_Mulk.pptx`;
}

function parseBulletLines(raw: string, fallback: string[]): string[] {
  const cleaned = String(raw || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*([-•*]|\d+[.)])\s*/, "").trim())
    .filter((line) => line.length > 0 && line !== "-");
  return cleaned.length > 0 ? cleaned : fallback;
}

function resolveStatus(
  isMet: boolean | null,
  hasData: boolean,
): "Tercapai" | "Belum Tercapai" | "Belum Ada Data" {
  if (!hasData || isMet === null) return "Belum Ada Data";
  return isMet ? "Tercapai" : "Belum Tercapai";
}

function shortDomainLabel(domain: string): string {
  if (domain.includes("YANMED")) return "Yanmed & Keperawatan";
  if (domain.includes("PENUNJANG")) return "Pelayanan Penunjang";
  return "Administrasi & Manajemen";
}

function resolvePrevPeriodTitle(reportModel: OfficialReportModel): string {
  const { period } = reportModel;
  const pYear = period.prevPeriodMonths.year;
  if (period.periode === "Semester") {
    return period.semester === "1"
      ? `TAHUN ${pYear} SEMESTER II`
      : `TAHUN ${pYear} SEMESTER I`;
  }
  if (period.periode === "Triwulan") {
    const prevRom = period.prevPeriodShortLabel.replace(/^TW\s+/i, "").trim();
    return `TRIWULAN ${prevRom} TAHUN ${pYear}`;
  }
  if (period.periode === "Bulanan") {
    return `${period.prevPeriodShortLabel.toUpperCase()} TAHUN ${pYear}`;
  }
  return `TAHUN ${pYear}`;
}

function computePrevInmAvg(
  records: DataMutuPayload[],
  year: string,
  monthIndices: number[],
): number | null {
  const vals: number[] = [];
  monthIndices.forEach((mIdx) => {
    const matched = records.filter((r) => {
      if (!r.tanggal || r.kategori === "IKP") return false;
      const dt = new Date(r.tanggal);
      return String(dt.getFullYear()) === year && dt.getMonth() === mIdx;
    });
    if (matched.length === 0) return;
    let num = 0;
    let den = 0;
    let sumCap = 0;
    matched.forEach((r) => {
      num += Number(r.numerator) || 0;
      den += Number(r.denominator) || 0;
      sumCap += Number(r.capaian) || 0;
    });
    const avg = den > 0 ? (num / den) * 100 : sumCap / matched.length;
    vals.push(Number(avg.toFixed(2)));
  });
  if (vals.length === 0) return null;
  return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2));
}

// Official RSUD Al-Mulk PDSA Templates per INM key matching PPT Slides 6..18
const OFFICIAL_INM_PDSA_TEMPLATES: Record<
  string,
  {
    planMet: string[];
    planUnmet: string[];
    doSteps: string[];
    studyNote: (avg: string, target: string, periodTitle: string) => string[];
    actionMet: string[];
    actionUnmet: string[];
  }
> = {
  inm_1: {
    planMet: [
      "Mempertahankan kepatuhan kebersihan tangan petugas sesuai standar INM (≥ 85%) di seluruh unit pelayanan.",
    ],
    planUnmet: [
      "Tingkatkan kepatuhan cuci tangan petugas dengan cara:",
      "Sosialisasi kepada seluruh petugas melalui IPCN dan IPCLN tentang pentingnya cuci tangan dan 5 momen cuci tangan.",
      "Supervisi monitoring kepada petugas yang belum melakukan 5 momen cuci tangan.",
    ],
    doSteps: [
      "Melakukan sosialisasi ulang oleh IPCN dan IPCLN terkait pentingnya cuci tangan dan 5 momen cuci tangan.",
      "Melaksanakan supervisi dan monitoring berfokus pada petugas yang belum patuh SPO cuci tangan di unit pelayanan.",
    ],
    studyNote: (avg, target, periodTitle) => [
      `Monitoring pelaksanaan supervisi cuci tangan melalui bukti dokumentasi supervisi pada ${periodTitle} (capaian ${avg} vs target ${target}).`,
    ],
    actionMet: [
      "Mempertahankan capaian kepatuhan kebersihan tangan dan melakukan audit berkala setiap bulan.",
    ],
    actionUnmet: [
      "Melakukan evaluasi kepatuhan cuci tangan per profesi pada bulan berikutnya dan melengkapi sarana handrub/wastafel.",
    ],
  },
  inm_2: {
    planMet: [
      "Mempertahankan capaian kepatuhan penggunaan alat pelindung diri (APD) yang sudah sesuai standar target INM 100%.",
    ],
    planUnmet: [
      "Meningkatkan kepatuhan penggunaan APD sesuai level risiko paparan hingga mencapai standar target INM 100%.",
    ],
    doSteps: [
      "Mempertahankan kedisiplinan petugas dalam penggunaan alat pelindung diri (APD) sesuai levelnya.",
      "Koordinasi dengan bagian pengadaan terkait dengan ketersediaan alat pelindung diri (APD).",
      "Melaksanakan supervisi dan monitoring dalam pelaksanaan SPO penggunaan APD.",
    ],
    studyNote: (avg, target, periodTitle) => [
      `Sosialisasi ulang tentang panduan dan SOP alat pelindung diri (APD) kepada seluruh petugas (${periodTitle}: ${avg} vs ${target}).`,
    ],
    actionMet: ["Melakukan monitoring dan evaluasi kepatuhan APD pada bulan berikutnya."],
    actionUnmet: [
      "Melakukan audit kepatuhan APD harian di ruang tindakan/isolasi serta evaluasi stok APD tiap unit.",
    ],
  },
  inm_3: {
    planMet: [
      "Mempertahankan capaian kepatuhan identifikasi pasien yang sudah sesuai standar target INM 100%.",
    ],
    planUnmet: [
      "Meningkatkan kepatuhan identifikasi pasien minimal 2 identitas sebelum tindakan hingga mencapai target 100%.",
    ],
    doSteps: [
      "Mempertahankan kedisiplinan petugas dalam hal identifikasi pasien dengan dibantu supervisi kepala ruangan.",
      "Koordinasi dengan bagian pengadaan terkait ketersediaan gelang identitas dan label identitas.",
    ],
    studyNote: () => [
      "Sosialisasi ulang tentang pentingnya identifikasi pasien yang benar sebelum pemberian obat, tindakan, dan pemeriksaan diagnostik.",
    ],
    actionMet: [
      "Gelang identitas dan label identitas selalu tersedia jika diperlukan sewaktu-waktu.",
      "Monitoring dan evaluasi dari Tim SKP berkaitan dengan identifikasi pasien.",
    ],
    actionUnmet: [
      "Audit mendadak kepatuhan identifikasi aktif minimal 2 identitas pasien di IGD, Rawat Inap, dan Penunjang.",
    ],
  },
  inm_4: {
    planMet: [
      "Mempertahankan capaian waktu tanggap operasi sectio caesarea emergency ≤ 30 menit sesuai standar INM ≥ 80%.",
    ],
    planUnmet: [
      "Mempercepat koordinasi tim PONEK, IBS, dan Anestesi agar waktu tanggap operasi SC emergensi ≤ 30 menit mencapai target ≥ 80%.",
    ],
    doSteps: ["Melanjutkan pelayanan kegawatdaruratan obstetri sesuai dengan kebutuhan klinis pasien."],
    studyNote: (avg, target) => [
      `Mensosialisasikan kembali SOP kesiapan kamar operasi cito dan evaluasi tren capaian (${avg} vs standar ${target}).`,
    ],
    actionMet: ["Evaluasi dan monitoring terutama tentang kecukupan tenaga & kesiapan ruang OK."],
    actionUnmet: [
      "Evaluasi hambatan transfer dari IGD/VK ke IBS dan kelengkapan tim siaga cito.",
    ],
  },
  inm_5: {
    planMet: [
      "Mempertahankan capaian waktu tunggu rawat jalan ≤ 60 menit sesuai target INM yaitu ≥ 80%.",
    ],
    planUnmet: [
      "Menurunkan waktu tunggu rawat jalan ≤ 60 menit melalui penjadwalan poli dan aktivasi pendaftaran online hingga ≥ 80%.",
    ],
    doSteps: [
      "Meminimalisir keterlambatan kedatangan dokter melalui pengaturan jadwal dokter di poliklinik spesialis.",
      "Koordinator poliklinik aktif mengingatkan dokter yang bertugas agar datang tepat waktu.",
      "Menjaga kualitas pelayanan melalui inovasi pendaftaran secara online.",
    ],
    studyNote: (avg, target, periodTitle) => [
      `Evaluasi waktu tunggu rawat jalan pada ${periodTitle}: capaian ${avg} (target ${target}).`,
    ],
    actionMet: [
      "Mempertahankan standar capaian waktu tunggu rawat jalan ≤ 60 menit & himbauan patuh SPO di Rajal dan RM.",
    ],
    actionUnmet: [
      "Sosialisasi ulang waktu tunggu Rajal, monitoring jam mulai poli, serta evaluasi alur RME & Rekam Medis.",
    ],
  },
  inm_6: {
    planMet: ["Mempertahankan capaian target penundaan operasi elektif ≤ 5%."],
    planUnmet: ["Menekan angka penundaan operasi elektif agar kembali memenuhi target ≤ 5%."],
    doSteps: [
      "Koordinasi Ka. Unit kamar operasi dan DPJP tentang penjadwalan operasi agar tidak terjadi penundaan.",
      "Supervisi persiapan pre-operasi oleh Ka. Unit.",
    ],
    studyNote: (avg, target) => [
      `Evaluasi kesesuaian jadwal operasi elektif dengan standar yang ditetapkan (capaian ${avg} vs ${target}).`,
    ],
    actionMet: [
      "Mempertahankan capaian mutu sesuai target ≤ 5% dan monitoring pelaksanaan SPO penundaan operasi elektif.",
    ],
    actionUnmet: [
      "Audit penyebab penundaan operasi (puasa, lab/rontgen belum siap, jadwal DPJP) bersama IBS & Komite Medik.",
    ],
  },
  inm_7: {
    planMet: ["Mempertahankan capaian target kepatuhan jam visite dokter ≤ pukul 14.00 sebesar ≥ 80%."],
    planUnmet: [
      "Meningkatkan kepatuhan waktu visite DPJP sebelum pukul 14.00 agar mencapai standar target ≥ 80%.",
    ],
    doSteps: [
      "Koordinasi kembali antar Ka. Unit dan DPJP untuk selalu mempertahankan jam visite ≤ jam 14.00 WIB.",
      "Supervisi harian pelaksanaan visite oleh Ka. Unit dan Komite Medik.",
    ],
    studyNote: (avg, target, periodTitle) => [
      `Persentase kepatuhan jam visite dokter pada ${periodTitle} tercatat ${avg} (standar ${target}).`,
    ],
    actionMet: [
      "Mempertahankan capaian target ≥ 80% serta koordinasi rutin antara Ka. Unit dan DPJP.",
    ],
    actionUnmet: [
      "Penyampaian feedback kepatuhan jam visite per DPJP bersama Direktur & Komite Medik.",
    ],
  },
  inm_8: {
    planMet: [
      "Mempertahankan pencapaian target pelaporan hasil kritis laboratorium ≤ 30 menit sesuai target INM 100%.",
    ],
    planUnmet: [
      "Memastikan seluruh hasil kritis laboratorium dilaporkan ≤ 30 menit kepada DPJP/ruangan (target 100%).",
    ],
    doSteps: [
      "Mengingatkan petugas laboratorium terkait standar waktu pelaporan hasil kritis ≤ 30 menit karena berpengaruh pada keselamatan pengobatan pasien.",
    ],
    studyNote: (avg, target) => [
      `Monitoring pelaksanaan kegiatan pelaporan kritis dan dokumentasi TBaK (capaian ${avg} vs ${target}).`,
    ],
    actionMet: ["Melakukan evaluasi ketepatan waktu lapor kritis pada bulan berikutnya."],
    actionUnmet: [
      "Audit jam temuan hasil kritis hingga konfirmasi read-back oleh petugas ruangan/IGD.",
    ],
  },
  inm_9: {
    planMet: [
      "Mempertahankan kepatuhan penggunaan obat sesuai Formularium Nasional memenuhi target INM ≥ 80%.",
    ],
    planUnmet: [
      "Meningkatkan kepatuhan penggunaan Formularium Nasional pada bulan berikutnya hingga tercapai standar ≥ 80%.",
    ],
    doSteps: [
      "Sosialisasi penerapan peresepan sesuai Formularium Nasional dan Formularium Rumah Sakit.",
      "Implementasi standarisasi asuhan klinik sesuai dengan Clinical Pathway dan koordinasi stok obat Fornas.",
    ],
    studyNote: (avg, target, periodTitle) => [
      `Evaluasi kepatuhan penggunaan Formularium Nasional pada ${periodTitle}: capaian ${avg} (target ${target}).`,
    ],
    actionMet: [
      "Mempertahankan pemantauan peresepan Fornas secara berkelanjutan bersama Instalasi Farmasi & Komite Farmasi Terapi.",
    ],
    actionUnmet: [
      "Meningkatkan koordinasi DPJP dan Farmasi untuk substitusi obat non-Fornas serta revisi ketersediaan e-Katalog.",
    ],
  },
  inm_10: {
    planMet: ["Mempertahankan capaian target kepatuhan terhadap alur klinis (Clinical Pathway) ≥ 80%."],
    planUnmet: [
      "Meningkatkan kepatuhan PPA terhadap pengisian dan implementasi 5 Clinical Pathway prioritas hingga ≥ 80%.",
    ],
    doSteps: [
      "Koordinasi antar Komite Medik dan DPJP untuk kelengkapan pengisian kepatuhan terhadap Clinical Pathway.",
      "Audit klinis dan medis secara berkala.",
    ],
    studyNote: (avg, target, periodTitle) => [
      `Capaian mutu Clinical Pathway pada ${periodTitle} tercatat ${avg} (target ${target}).`,
    ],
    actionMet: ["Mempertahankan capaian target ≥ 80% dan audit klinis serta medis secara berkala."],
    actionUnmet: [
      "Review hambatan pengisian CP lintas profesi (dokter, perawat, gizi, farmasi) pada 5 kasus prioritas.",
    ],
  },
  inm_11: {
    planMet: [
      "Mempertahankan capaian target kepatuhan upaya pencegahan risiko pasien jatuh sebesar 100%.",
    ],
    planUnmet: [
      "Mencapai kepatuhan 100% dalam asesmen awal, asesmen ulang, dan pemasangan penanda risiko jatuh.",
    ],
    doSteps: [
      "Terus melakukan sosialisasi asesmen risiko jatuh dan supervisi oleh Ka. Unit.",
      "Screening asesmen awal dan asesmen ulang risiko jatuh di seluruh ruang rawat inap.",
    ],
    studyNote: (avg, target, periodTitle) => [
      `Capaian kepatuhan pencegahan risiko jatuh pada ${periodTitle} tercatat ${avg} (standar ${target}).`,
    ],
    actionMet: [
      "Audit status pasien secara berkala oleh Ka. Ruangan dan monitoring asesmen awal/ulang risiko jatuh.",
    ],
    actionUnmet: [
      "Kelengkapan ketersediaan kancing kuning, segitiga risiko jatuh, dan edukasi keluarga pasien.",
    ],
  },
  inm_12: {
    planMet: ["Mempertahankan capaian target kecepatan waktu tanggap komplain ≥ 80%."],
    planUnmet: [
      "Mempercepat respon penanganan komplain pasien/keluarga sesuai SLA agar memenuhi target ≥ 80%.",
    ],
    doSteps: [
      "Pemantauan kecepatan respon komplain terus dipertahankan dan langsung ditindaklanjuti oleh unit penanganan komplain.",
      "Monitoring dilaksanakan setiap bulannya.",
    ],
    studyNote: (avg, target, periodTitle) => [
      `Capaian kecepatan waktu tanggap komplain pada ${periodTitle}: ${avg} (standar ${target}).`,
    ],
    actionMet: [
      "Mempertahankan capaian target ≥ 80%, menindaklanjuti komplain dengan segera, dan monitoring berkala.",
    ],
    actionUnmet: [
      "Evaluasi alur eskalasi keluhan lintas unit melalui Humas & Pengaduan Pelanggan.",
    ],
  },
  inm_13: {
    planMet: ["Mempertahankan capaian target kepuasan pasien (IKM) ≥ 76,61%."],
    planUnmet: [
      "Meningkatkan indeks kepuasan pasien di unit layanan agar kembali melampaui target ≥ 76,61%.",
    ],
    doSteps: [
      "Pemantauan kepuasan pasien dilakukan secara berkala agar mutu layanan tetap terjaga dan dievaluasi setiap 3 bulan.",
    ],
    studyNote: (avg, target, periodTitle) => [
      `Capaian kepuasan pasien pada ${periodTitle} tercatat ${avg} (target ${target}).`,
    ],
    actionMet: [
      "Mempertahankan capaian target ≥ 76,61% dan terus melakukan pemantauan kepuasan pasien menggunakan kuesioner.",
    ],
    actionUnmet: [
      "Menindaklanjuti poin keluhan dengan skor IKM terendah (waktu tunggu, keramahan, kebersihan fasilitas).",
    ],
  },
};

function chunkArray<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

export function buildRapatPresentationDeck(params: {
  reportModel: OfficialReportModel;
  rapatRecord: RapatKoordinasiRecord;
  dataMutuList?: DataMutuPayload[];
}): PresentationDeckPayload {
  const { reportModel, rapatRecord, dataMutuList = [] } = params;
  const { period } = reportModel;
  const prevPeriodTitle = resolvePrevPeriodTitle(reportModel);

  const agendaItems = parseBulletLines(rapatRecord.susunanAcara, [
    "Pembukaan dan Arahan Direktur UOBK RSUD Al-Mulk",
    `Pemaparan Capaian Indikator Mutu ${period.shortPeriodTitle}`,
    "Evaluasi Keselamatan Pasien, PPI, & Manajemen Risiko",
    "Penetapan Rekomendasi & Rencana Tindak Lanjut (RTL)",
  ]).slice(0, 6);

  // Slide 4: Previous period INM Table (using exact prevPeriodMonths if dataMutuList passed, else prevYearAvg)
  const inmPrevTable: PresentationIndicatorRow[] = reportModel.inmList.map((item, idx) => {
    const spec = INM_13_SPECS[idx];
    let prevAvgVal = item.prevYearAvg;
    if (dataMutuList.length > 0 && spec) {
      const idSet = new Set(spec.matchIds.map((x) => x.toLowerCase()));
      const specRecs = dataMutuList.filter((d) => {
        if (d.kategori === "IKP") return false;
        const indId = String(d.indikator_id || "").toLowerCase();
        if (indId && idSet.has(indId)) return true;
        const indName = String(d.indikator_name || "").toLowerCase();
        return Boolean(
          indName && spec.titleKeywords.some((kw) => indName.includes(kw.toLowerCase())),
        );
      });
      prevAvgVal = computePrevInmAvg(
        specRecs,
        period.prevPeriodMonths.year,
        period.prevPeriodMonths.monthIndices,
      );
    }
    const prevMet = evaluateTargetMet(
      prevAvgVal,
      item.targetText,
      isReverseTarget(item.targetText, item.reverse),
    );
    const hasPrev = prevAvgVal !== null;
    return {
      code: item.code,
      title: item.title,
      target: item.targetText,
      capaianText: hasPrev ? fmtPct(prevAvgVal) : "Belum Input",
      capaianNum: prevAvgVal,
      targetNum: item.targetNum,
      status: resolveStatus(prevMet, hasPrev),
    };
  });

  // Slide 5: Current period INM Table
  const inmCurrTable: PresentationIndicatorRow[] = reportModel.inmList.map((item) => ({
    code: item.code,
    title: item.title,
    target: item.targetText,
    capaianText: item.hasCurrData ? fmtPct(item.currYearAvg) : "Belum Input",
    capaianNum: item.hasCurrData ? item.currYearAvg : null,
    targetNum: item.targetNum,
    status: resolveStatus(item.isMet, item.hasCurrData),
  }));

  const inmPart1 = inmCurrTable.slice(0, 7);
  const inmPart2 = inmCurrTable.slice(7, 13);
  const inmUnmetTitles = reportModel.inmList
    .filter((i) => i.hasCurrData && i.isMet === false)
    .map((i) => `${i.code}: ${i.title} (${fmtPct(i.currYearAvg)} vs ${i.targetText})`);

  const monthLabels = period.monthCols.map((m) => m.full);

  // Slides 6..18: 13 Individual INM slides with Line/Bar trend + Analisa + PDSA 4-row Table
  const inmDetails: PresentationInmDetailSlideData[] = reportModel.inmList.map((inm, idx) => {
    const tpl = OFFICIAL_INM_PDSA_TEMPLATES[inm.key];
    const avgStr = inm.hasCurrData ? fmtPct(inm.currYearAvg) : "-";
    const pdsa: PresentationPdsaBlock = tpl
      ? {
          plan:
            inm.isMet === true
              ? tpl.planMet
              : tpl.planUnmet,
          do: tpl.doSteps,
          study: tpl.studyNote(avgStr, inm.targetText, period.shortPeriodTitle),
          action:
            inm.isMet === true
              ? tpl.actionMet
              : inm.rekomendasi && inm.rekomendasi.length > 0
                ? inm.rekomendasi.slice(0, 3)
                : tpl.actionUnmet,
        }
      : {
          plan: [`Menjaga dan mencapai target ${inm.title} (${inm.targetText}).`],
          do: ["Pelaksanaan sesuai SPO dan pengumpulan data rutin melalui OPTIMUS."],
          study: [`Capaian pada ${period.shortPeriodTitle} tercatat ${avgStr}.`],
          action: inm.rekomendasi.slice(0, 3),
        };

    const customAnalisa = inm.hasCurrData
      ? `Berdasarkan hasil grafik di atas terhadap ${inm.title} pada ${period.shortPeriodTitle} di UOBK RSUD Al-Mulk Kota Sukabumi ${
          inm.isMet ? "sudah sesuai standar" : "belum sesuai standar"
        } yang ditetapkan dengan rata-rata capaian yaitu ${avgStr} (standar target ${inm.targetText}).`
      : `Berdasarkan rekapitulasi sistem OPTIMUS pada ${period.shortPeriodTitle}, data observasi indikator "${inm.title}" (standar ${inm.targetText}) belum diinputkan pada Menu Input Data untuk periode ini.`;

    return {
      index: idx,
      key: inm.key,
      code: inm.code,
      title: inm.title,
      targetText: inm.targetText,
      targetNum: inm.targetNum,
      reverse: inm.reverse,
      monthLabels,
      monthValues: inm.currYearValues,
      avgText: avgStr,
      avgNum: inm.currYearAvg,
      isMet: inm.isMet,
      hasData: inm.hasCurrData,
      analisa: customAnalisa,
      pdsa,
    };
  });

  // Slide 21-22 & 23-31: IMP-RS Table + 9 Detailed IMP-RS Slides
  const impRsRows: PresentationIndicatorRow[] = reportModel.impRsList.map((item) => ({
    code: item.subCode.split(" - ")[0] || item.subCode,
    title: item.indicatorTitle,
    target: item.targetText,
    capaianText: item.hasData ? fmtPct(item.avgValue) : "Belum Input",
    capaianNum: item.hasData ? item.avgValue : null,
    targetNum: item.targetNum,
    status: resolveStatus(item.isMet, item.hasData),
  }));

  const impRsDetails: PresentationImpRsDetailSlideData[] = reportModel.impRsList.map((imp, idx) => {
    const isSkp = idx < 6;
    const groupNumber = isSkp ? 1 : idx === 6 ? 2 : idx === 7 ? 3 : 4;
    const groupTitle = isSkp
      ? "1. INDIKATOR SASARAN KESELAMATAN PASIEN"
      : idx === 6
        ? "2. INDIKATOR PELAYANAN KLINIS PRIORITAS"
        : idx === 7
          ? "3. INDIKATOR SESUAI TUJUAN STRATEGIS RUMAH SAKIT"
          : "4. INDIKATOR TERKAIT PERBAIKAN SISTEM";
    const letterPrefix = isSkp ? `${String.fromCharCode(97 + idx)}. ` : "";
    const avgStr = imp.hasData ? fmtPct(imp.avgValue) : "-";

    const analisa = imp.hasData
      ? `Dari grafik di atas terlihat bahwa capaian mutu ${imp.indicatorTitle.toLowerCase()} pada ${period.shortPeriodTitle} ${
          imp.isMet ? "sudah sesuai" : "belum sesuai"
        } dengan standar yang ditetapkan yaitu rata-rata ${avgStr} (target ${imp.targetText}).`
      : `Data indikator "${imp.indicatorTitle}" (target ${imp.targetText}) pada ${period.shortPeriodTitle} belum terinput dari unit terkait pada menu Input Data.`;

    return {
      index: idx,
      key: imp.key,
      groupNumber,
      groupTitle,
      letterPrefix,
      subTitle: imp.indicatorTitle,
      targetText: imp.targetText,
      targetNum: imp.targetNum,
      reverse: imp.reverse,
      monthLabels,
      monthValues: imp.monthlyValues,
      avgText: avgStr,
      avgNum: imp.avgValue,
      isMet: imp.isMet,
      hasData: imp.hasData,
      analisa,
      tindakLanjut: imp.rekomendasi,
    };
  });

  // Slides 33..35: IMP-Unit rows (paginated 10 rows per slide)
  const impUnitMapped: PresentationImpUnitRow[] = reportModel.impUnitRows.map((row) => ({
    no: row.no,
    title: row.title,
    standar: row.standar,
    capaianText: row.hasData ? row.capaianText : "-",
    isMet: row.isMet,
    hasData: row.hasData,
    keterangan: !row.hasData ? "Belum input" : row.isMet ? "Tercapai" : "Belum tercapai",
  }));
  const impUnitChunks =
    impUnitMapped.length > 0 ? chunkArray(impUnitMapped, 10) : [[]];

  const allImpUnitIndicatorRows: PresentationIndicatorRow[] = reportModel.impUnitRows.map(
    (row) => ({
      code: `U-${row.no}`,
      title: row.title,
      target: row.standar,
      capaianText: row.hasData ? row.capaianText : "Belum Input",
      capaianNum: row.hasData ? row.capaianVal : null,
      targetNum: 100,
      status: resolveStatus(row.isMet, row.hasData),
    }),
  );

  const priorityUnitRows = allImpUnitIndicatorRows
    .filter((r) => r.status === "Belum Tercapai")
    .slice(0, 6);
  const topMetUnitRows = allImpUnitIndicatorRows
    .filter((r) => r.status === "Tercapai")
    .slice(0, 6);

  const domainMap = new Map<
    string,
    { total: number; measured: number; met: number; unmet: string[] }
  >();
  reportModel.spmGroups.forEach((group) => {
    const key = shortDomainLabel(group.domainGroup);
    const entry = domainMap.get(key) || { total: 0, measured: 0, met: 0, unmet: [] };
    group.items.forEach((item) => {
      entry.total += 1;
      if (item.hasData) {
        entry.measured += 1;
        if (item.isMet) entry.met += 1;
        else entry.unmet.push(`${item.title} (${item.avgText})`);
      }
    });
    domainMap.set(key, entry);
  });

  const spmClusters: PresentationSpmCluster[] = Array.from(domainMap.entries()).map(
    ([domainTitle, d]) => {
      const pctNum = d.measured > 0 ? Number(((d.met / d.measured) * 100).toFixed(1)) : 0;
      return {
        domainTitle,
        total: d.total,
        measured: d.measured,
        met: d.met,
        pctNum,
        pctText: d.measured > 0 ? fmtPct(pctNum) : "-",
        highlightUnmet: d.unmet.slice(0, 2),
      };
    },
  );

  const executiveKpis: PresentationKpiCard[] = [
    {
      label: "Indikator Nasional Mutu (INM)",
      valueText: reportModel.inmMeasuredCount > 0 ? fmtPct(reportModel.inmPct) : "0%",
      sublabel: `${reportModel.inmMetCount} tercapai dari ${reportModel.inmMeasuredCount} terukur (${reportModel.inmList.length} INM)`,
      tone: reportModel.inmPct >= 80 ? "emerald" : "amber",
    },
    {
      label: "IMP Rumah Sakit (SKP & Prioritas)",
      valueText: reportModel.impRsMeasuredCount > 0 ? fmtPct(reportModel.impRsPct) : "0%",
      sublabel: `${reportModel.impRsMetCount} tercapai dari ${reportModel.impRsMeasuredCount} terukur (${reportModel.impRsList.length} indikator)`,
      tone: reportModel.impRsPct >= 80 ? "blue" : "amber",
    },
    {
      label: "IMP Unit Pelayanan",
      valueText: reportModel.impUnitRows.length > 0 ? fmtPct(reportModel.impUnitPct) : "0%",
      sublabel: `${reportModel.impUnitMetCount} tercapai · ${reportModel.impUnitUnmetCount} belum tercapai`,
      tone: reportModel.impUnitPct >= 80 ? "emerald" : "amber",
    },
    {
      label: "Standar Pelayanan Minimal (SPM)",
      valueText: reportModel.spmMeasuredCount > 0 ? fmtPct(reportModel.spmPct) : "0%",
      sublabel: `${reportModel.spmMetCount} tercapai dari ${reportModel.spmMeasuredCount} terukur (${reportModel.spmTotalCount} SPM)`,
      tone: reportModel.spmPct >= 80 ? "emerald" : "rose",
    },
  ];

  const executiveHighlights: string[] = [
    `Capaian INM pada ${period.shortPeriodTitle}: ${reportModel.inmMetCount} dari ${reportModel.inmMeasuredCount} indikator terukur mencapai target (${fmtPct(reportModel.inmPct)}).`,
    `Kepatuhan PPI — Kebersihan Tangan ${fmtPct(reportModel.ppiData.hhCurrAvg)} dan Penggunaan APD ${fmtPct(reportModel.ppiData.apdCurrAvg)}.`,
    `Pelaporan Insiden Keselamatan Pasien (IKP): tercatat ${reportModel.ikp.totals.total} laporan (Sentinel: ${reportModel.ikp.totals.sentinel}, KTD: ${reportModel.ikp.totals.ktd}).`,
    `Efisiensi Rawat Inap: ${reportModel.rawatInapMetCount} dari ${reportModel.rawatInapStats.length} indikator rawat inap sesuai standar nasional.`,
  ];

  const autoSystemActions: string[] = [];
  if (inmUnmetTitles.length > 0) {
    autoSystemActions.push(
      `Prioritas PDSA pada INM belum mencapai target: ${inmUnmetTitles.slice(0, 2).join("; ")}.`,
    );
  }
  if (reportModel.impUnitUnmetCount > 0) {
    autoSystemActions.push(
      `Monitoring & supervisi terfokus terhadap ${reportModel.impUnitUnmetCount} indikator IMP-Unit yang belum memenuhi standar.`,
    );
  }
  if (reportModel.spmUnmetTitles.length > 0) {
    autoSystemActions.push(
      `Percepatan tindak lanjut SPM: ${reportModel.spmUnmetTitles.slice(0, 2).join(", ")}.`,
    );
  }
  if (autoSystemActions.length === 0) {
    autoSystemActions.push(
      "Pertahankan konsistensi capaian indikator mutu di seluruh unit dan lanjutkan audit kepatuhan berkala melalui OPTIMUS.",
    );
  }

  const meetingRecommendations = parseBulletLines(rapatRecord.rekomendasi, [
    "Lakukan evaluasi PDSA pada seluruh indikator yang belum memenuhi standar target.",
    "Tingkatkan kedisiplinan input data indikator mutu tepat waktu oleh seluruh PIC unit.",
    "Lakukan supervisi rutin kepatuhan Hand Hygiene 5 Momen, APD, dan identifikasi pasien.",
  ]).slice(0, 6);

  const cpStatus = resolveStatus(
    reportModel.cpEvaluation.isMet,
    reportModel.cpEvaluation.currPeriodAvg !== null,
  );

  const ranapHighlights = reportModel.rawatInapStats.slice(0, 6).map((s) => ({
    label: s.indikator.split(" (")[0] || s.indikator,
    value: s.capaian || "-",
    standar: s.standar || "-",
  }));

  const ikpCounts: PresentationIkpCount[] = [
    { jenis: "KNC", jumlah: reportModel.ikp.totals.knc, colorHex: "4472C4" },
    { jenis: "KTC", jumlah: reportModel.ikp.totals.ktc, colorHex: "ED7D31" },
    { jenis: "KTD", jumlah: reportModel.ikp.totals.ktd, colorHex: "A5A5A5" },
    { jenis: "KPC", jumlah: reportModel.ikp.totals.kpc, colorHex: "FFC000" },
    { jenis: "SENTINEL", jumlah: reportModel.ikp.totals.sentinel, colorHex: "C00000" },
  ];

  const priorityRisks: PresentationRiskItem[] = reportModel.priorityRisks
    .slice(0, 6)
    .map((r, idx) => ({
      no: idx + 1,
      pernyataan: r.prioritas || "-",
      unit: r.pemilik || "-",
      skor: r.status || "-",
      kontrol: r.pengendalian || "-",
    }));

  // =========================================================================
  // BUILD FULL 38+ SLIDE SEQUENCE MATCHING OFFICIAL RSUD AL-MULK PPTX
  // =========================================================================
  const slides: PresentationSlideMeta[] = [];
  const pushSlide = (
    item: Omit<PresentationSlideMeta, "index">,
  ) => {
    slides.push({ index: slides.length + 1, ...item });
  };

  pushSlide({
    id: "slide-cover",
    kind: "cover",
    navTitle: "Sampul Utama",
    title: "UPAYA PENINGKATAN MUTU DAN KESELAMATAN PASIEN",
    subtitle: `UOBK RSUD AL-MULK KOTA SUKABUMI · ${period.coverPeriodBanner}`,
    speakerNotes: `Selamat pagi/siang Bapak Direktur dan seluruh jajaran. Berikut pemaparan Upaya Peningkatan Mutu dan Keselamatan Pasien UOBK RSUD Al-Mulk periode ${period.shortPeriodTitle} (${period.rangeLabel}).`,
  });

  pushSlide({
    id: "slide-pejuang-mutu",
    kind: "pejuang_mutu",
    navTitle: "Struktur & Pejuang Mutu",
    title: "PEJUANG MUTU UNIT UOBK RSUD AL MULK KOTA SUKABUMI",
    subtitle: "Struktur Organisasi Tim Mutu & Pengumpul Data Unit",
    speakerNotes: "Struktur organisasi Tim Mutu bersama Penanggung Jawab (Kepala Instalasi/Unit), Validator (Tim Mutu), dan Pengumpul Data (Kepala Ruangan dan PIC Data Unit).",
  });

  pushSlide({
    id: "slide-inm-overview",
    kind: "inm_overview",
    navTitle: "Daftar 13 INM",
    title: "(INM) Indikator Nasional Mutu PMK. NO 30 Tahun 2022",
    subtitle: "13 Indikator Nasional Mutu Pelayanan Kesehatan RSUD Al-Mulk",
    speakerNotes: "Penjelasan umum mengenai 13 Indikator Nasional Mutu sesuai PMK Nomor 30 Tahun 2022 yang diukur rutin setiap bulan.",
  });

  pushSlide({
    id: "slide-inm-prev-table",
    kind: "inm_table_prev",
    navTitle: `INM (${period.prevPeriodShortLabel})`,
    title: `CAPAIAN INM ${prevPeriodTitle}`,
    subtitle: `Pembanding Periode Sebelumnya (${prevPeriodTitle})`,
    speakerNotes: `Rekapitulasi capaian 13 INM pada periode pembanding sebelumnya (${prevPeriodTitle}).`,
  });

  pushSlide({
    id: "slide-inm-curr-table",
    kind: "inm_table_curr",
    navTitle: `INM (${period.shortPeriodTitle.replace("Tahun ", "")})`,
    title: `CAPAIAN INM ${period.shortPeriodTitle.toUpperCase()}`,
    subtitle: `${reportModel.inmMetCount} tercapai dari ${reportModel.inmMeasuredCount} INM terukur (${fmtPct(reportModel.inmPct)})`,
    speakerNotes: `Rekapitulasi capaian 13 INM pada periode berjalan (${period.shortPeriodTitle}): ${reportModel.inmMetCount} indikator tercapai target.`,
  });

  inmDetails.forEach((d, idx) => {
    pushSlide({
      id: `slide-inm-detail-${idx + 1}`,
      kind: "inm_detail",
      refIndex: idx,
      navTitle: `INM ${idx + 1}`,
      title: `${idx + 1}. ${d.title}`,
      subtitle: `${period.shortPeriodTitle} · Target ${d.targetText} · Rata-rata ${d.avgText}`,
      speakerNotes: `${d.code} (${d.title}): rata-rata capaian ${d.avgText} terhadap target ${d.targetText}. Bahas poin Plan-Do-Study-Action (PDSA) di panel kanan.`,
    });
  });

  pushSlide({
    id: "slide-kemenkes-inm",
    kind: "kemenkes_inm",
    navTitle: "Lapor Kemenkes",
    title: "Pelaporan INM Ke KEMENKES",
    subtitle: `Monitoring Pelaporan Mutufasyankes Kemenkes RI · RSUD Al-Mulk (3272075)`,
    speakerNotes: `Status pemantauan pelaporan Indikator Nasional Mutu RSUD Al-Mulk (kode RS 3272075) ke portal Mutufasyankes Kemenkes RI.`,
  });

  pushSlide({
    id: "slide-imprs-cover",
    kind: "imprs_cover",
    navTitle: "IMP-RS Pembuka",
    title: "IMP-RS — Indikator Mutu Prioritas Rumah Sakit",
    subtitle: `${period.shortPeriodTitle} · UOBK RSUD Al-Mulk Kota Sukabumi`,
    speakerNotes: `Memasuki bagian Indikator Mutu Prioritas Rumah Sakit (IMP-RS) untuk periode ${period.shortPeriodTitle}.`,
  });

  pushSlide({
    id: "slide-imprs-table-1",
    kind: "imprs_table_1",
    navTitle: "Tabel IMP-RS (SKP)",
    title: `CAPAIAN IMP-RS ${period.shortPeriodTitle.toUpperCase()}`,
    subtitle: "1. Indikator Sasaran Keselamatan Pasien (SKP 1 – SKP 6)",
    speakerNotes: "Rekapitulasi 6 indikator Sasaran Keselamatan Pasien (SKP 1–6) pada IMP-RS.",
  });

  pushSlide({
    id: "slide-imprs-table-2",
    kind: "imprs_table_2",
    navTitle: "Tabel IMP-RS (2–5)",
    title: `CAPAIAN IMP-RS ${period.shortPeriodTitle.toUpperCase()}`,
    subtitle: "Pelayanan Klinis Prioritas, Tujuan Strategis, Perbaikan Sistem & FMEA",
    speakerNotes: "Lanjutan tabel IMP-RS nomor 2 hingga 5 (klinis prioritas, pelatihan SDM, pendaftaran online, dan manajemen risiko FMEA).",
  });

  impRsDetails.forEach((d, idx) => {
    pushSlide({
      id: `slide-imprs-detail-${idx + 1}`,
      kind: "imprs_detail",
      refIndex: idx,
      navTitle: `IMP-RS ${idx < 6 ? `SKP ${idx + 1}` : `#${d.groupNumber}`}`,
      title: d.groupTitle,
      subtitle: `${d.letterPrefix}${d.subTitle}`,
      speakerNotes: `${d.groupTitle} — ${d.subTitle}: capaian ${d.avgText} (target ${d.targetText}).`,
    });
  });

  pushSlide({
    id: "slide-imprs-fmea",
    kind: "imprs_fmea",
    navTitle: "Manajemen Risiko",
    title: "5. INDIKATOR MANAJEMEN RISIKO",
    subtitle: "FMEA kebersihan di lingkungan UOBK RSUD Al-Mulk",
    speakerNotes: "Pemaparan indikator manajemen risiko rumah sakit dan tindak lanjut Failure Mode and Effect Analysis (FMEA).",
  });

  impUnitChunks.forEach((_, cIdx) => {
    pushSlide({
      id: `slide-imp-unit-${cIdx + 1}`,
      kind: "imp_unit_table",
      refIndex: cIdx,
      navTitle: `IMP-Unit (${cIdx + 1}/${impUnitChunks.length})`,
      title: `CAPAIAN IMP UNIT ${period.shortPeriodTitle.toUpperCase()}`,
      subtitle: `Halaman ${cIdx + 1} dari ${impUnitChunks.length} · ${reportModel.impUnitMetCount} tercapai · ${reportModel.impUnitUnmetCount} belum tercapai`,
      speakerNotes: `Tabel capaian Indikator Mutu Prioritas Unit (IMP-Unit) bagian ${cIdx + 1} dari ${impUnitChunks.length}.`,
    });
  });

  pushSlide({
    id: "slide-ikp-monitoring",
    kind: "ikp_monitoring",
    navTitle: "Monitoring IKP",
    title: "INSIDEN KESELAMATAN PASIEN (IKP)",
    subtitle: `Total ${reportModel.ikp.totals.total} Insiden Terlapor · ${period.rangeLabel}`,
    speakerNotes: `Ringkasan distribusi dan rincian laporan Insiden Keselamatan Pasien (KNC, KTC, KTD, KPC, Sentinel) serta kepatuhan pelaporan ke Kemenkes.`,
  });

  pushSlide({
    id: "slide-alur-ikp",
    kind: "alur_ikp",
    navTitle: "Alur Insiden",
    title: "ALUR PELAPORAN INSIDEN INTERNAL",
    subtitle: "Standar Alur Pelaporan 2x24 Jam, Grading Risiko, Investigasi & RCA RSUD Al-Mulk",
    speakerNotes: "Penegasan kembali alur pelaporan insiden internal 2x24 jam dari Unit ke Atasan Langsung, Tim KP-RS, Direktur, dan KPPRS.",
  });

  pushSlide({
    id: "slide-closing",
    kind: "closing",
    navTitle: "Terima Kasih",
    title: "Terima kasih ………………..",
    subtitle: `Komite Mutu UOBK RSUD Al-Mulk Kota Sukabumi · ${period.shortPeriodTitle}`,
    speakerNotes: `Terima kasih atas perhatian Bapak Direktur dan seluruh PIC Data Unit. Dilanjutkan sesi diskusi dan tindak lanjut RTL.`,
  });

  return {
    meta: {
      hospitalName: "UOBK RSUD AL-MULK",
      hospitalSubtitle: "DINAS KESEHATAN PEMERINTAH KOTA SUKABUMI",
      meetingTitle: rapatRecord.judulRapat || "UPAYA PENINGKATAN MUTU DAN KESELAMATAN PASIEN",
      meetingCategory: rapatRecord.kategoriRapat || "Triwulan",
      meetingDateFormatted: formatIndonesianDateWithDay(rapatRecord.tanggalRapat),
      meetingLocation: rapatRecord.tempatRapat || "Ruang Rapat Lantai 2",
      meetingTime: rapatRecord.waktuRapat || "Pukul 09:00 WIB s.d Selesai",
      periodTitle: period.shortPeriodTitle,
      prevPeriodTitle,
      periodRange: period.rangeLabel,
      periodBanner: period.coverPeriodBanner,
      periodKey: period.periodKey,
      direkturNama: rapatRecord.direkturNama,
      direkturNip: rapatRecord.direkturNip,
      pimpinanNama: rapatRecord.pimpinanPertemuanNama,
      notulisNama: rapatRecord.notulisNama,
      fileName: buildPptxFileName(period.periodKey, rapatRecord.kategoriRapat),
    },
    agendaItems,
    executiveKpis,
    executiveHighlights,
    inmPart1,
    inmPart2,
    inmPrevTable,
    inmCurrTable,
    inmDetails,
    inmSummary: {
      met: reportModel.inmMetCount,
      measured: reportModel.inmMeasuredCount,
      total: reportModel.inmList.length,
      pctText: fmtPct(reportModel.inmPct),
      unmetTitles: inmUnmetTitles,
      monthLabels,
    },
    impRsRows,
    impRsDetails,
    impRsSummary: {
      met: reportModel.impRsMetCount,
      measured: reportModel.impRsMeasuredCount,
      total: reportModel.impRsList.length,
      pctText: fmtPct(reportModel.impRsPct),
    },
    impUnitChunks,
    impUnitSummary: {
      met: reportModel.impUnitMetCount,
      unmet: reportModel.impUnitUnmetCount,
      total: reportModel.impUnitRows.length,
      pctText: fmtPct(reportModel.impUnitPct),
      priorityRows: priorityUnitRows,
      topMetRows: topMetUnitRows,
    },
    ppiSummary: {
      hhCurrText: fmtPct(reportModel.ppiData.hhCurrAvg),
      hhCurrNum: reportModel.ppiData.hhCurrAvg,
      hhPrevText: fmtPct(reportModel.ppiData.hhPrevAvg),
      hhDokterText: fmtPct(reportModel.ppiData.hhDokterAvg),
      apdCurrText: fmtPct(reportModel.ppiData.apdCurrAvg),
      apdCurrNum: reportModel.ppiData.apdCurrAvg,
      apdPrevText: fmtPct(reportModel.ppiData.apdPrevAvg),
      haisRows: reportModel.ppiData.haisRows.map((h) => ({
        nama: h.nama,
        standar: h.standar,
        prevVal: h.prevVal,
        avg: h.avg,
      })),
      analisaSingkat: reportModel.ppiData.haisAnalisa || reportModel.ppiData.hhAnalisa,
    },
    spmClusters,
    spmSummary: {
      total: reportModel.spmTotalCount,
      measured: reportModel.spmMeasuredCount,
      met: reportModel.spmMetCount,
      pctText: fmtPct(reportModel.spmPct),
      unmetTitles: reportModel.spmUnmetTitles.slice(0, 5),
    },
    cpAndRanap: {
      cpAvgText:
        reportModel.cpEvaluation.currPeriodAvg !== null
          ? fmtPct(reportModel.cpEvaluation.currPeriodAvg)
          : "Belum Input",
      cpTargetText: `≥ ${reportModel.cpEvaluation.standarVal}%`,
      cpStatus,
      ranapHighlights,
    },
    safetyAndRisk: {
      ikpTotal: reportModel.ikp.totals.total,
      ikpCounts,
      ikpAnalisa: reportModel.ikp.analisaJenis,
      incidentDetails: reportModel.ikp.incidentDescriptions,
      budayaScoreText:
        reportModel.budayaScorePct !== null
          ? fmtPct(reportModel.budayaScorePct)
          : "Belum Tersedia",
      priorityRisks,
    },
    recommendations: {
      autoSystemActions,
      meetingRecommendations,
    },
    slides,
  };
}
