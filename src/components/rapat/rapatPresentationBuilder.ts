import {
  OfficialReportModel,
  fmtPct,
} from "../laporan/laporanAggregation";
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
}

export interface PresentationRiskItem {
  no: number;
  pernyataan: string;
  unit: string;
  skor: string;
  kontrol: string;
}

export interface PresentationSlideMeta {
  index: number; // 1..10
  id: string;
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
  inmSummary: {
    met: number;
    measured: number;
    total: number;
    pctText: string;
    unmetTitles: string[];
  };
  impRsRows: PresentationIndicatorRow[];
  impRsSummary: {
    met: number;
    measured: number;
    total: number;
    pctText: string;
  };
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

export function buildRapatPresentationDeck(params: {
  reportModel: OfficialReportModel;
  rapatRecord: RapatKoordinasiRecord;
}): PresentationDeckPayload {
  const { reportModel, rapatRecord } = params;
  const { period } = reportModel;

  const agendaItems = parseBulletLines(rapatRecord.susunanAcara, [
    "Pembukaan dan Arahan Direktur UOBK RSUD Al-Mulk",
    `Pemaparan Capaian Indikator Mutu ${period.shortPeriodTitle}`,
    "Evaluasi Keselamatan Pasien, PPI, & Manajemen Risiko",
    "Penetapan Rekomendasi & Rencana Tindak Lanjut (RTL)",
  ]).slice(0, 6);

  const inmAllRows: PresentationIndicatorRow[] = reportModel.inmList.map((item) => ({
    code: item.code,
    title: item.title,
    target: item.targetText,
    capaianText: item.hasCurrData ? fmtPct(item.currYearAvg) : "Belum Input",
    capaianNum: item.hasCurrData ? item.currYearAvg : null,
    targetNum: item.targetNum,
    status: resolveStatus(item.isMet, item.hasCurrData),
  }));

  const inmPart1 = inmAllRows.slice(0, 7);
  const inmPart2 = inmAllRows.slice(7, 13);
  const inmUnmetTitles = reportModel.inmList
    .filter((i) => i.hasCurrData && i.isMet === false)
    .map((i) => `${i.code}: ${i.title} (${fmtPct(i.currYearAvg)} vs ${i.targetText})`);

  const impRsRows: PresentationIndicatorRow[] = reportModel.impRsList.map((item) => ({
    code: item.subCode.split(" - ")[0] || item.subCode,
    title: item.indicatorTitle,
    target: item.targetText,
    capaianText: item.hasData ? fmtPct(item.avgValue) : "Belum Input",
    capaianNum: item.hasData ? item.avgValue : null,
    targetNum: item.targetNum,
    status: resolveStatus(item.isMet, item.hasData),
  }));

  const allImpUnitRows: PresentationIndicatorRow[] = reportModel.impUnitRows.map((row) => ({
    code: `U-${row.no}`,
    title: row.title,
    target: row.standar,
    capaianText: row.hasData ? row.capaianText : "Belum Input",
    capaianNum: row.hasData ? row.capaianVal : null,
    targetNum: 100,
    status: resolveStatus(row.isMet, row.hasData),
  }));

  const priorityUnitRows = allImpUnitRows
    .filter((r) => r.status === "Belum Tercapai")
    .slice(0, 6);
  const topMetUnitRows = allImpUnitRows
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
      valueText:
        reportModel.impUnitRows.length > 0 ? fmtPct(reportModel.impUnitPct) : "0%",
      sublabel: `${reportModel.impUnitMetCount} tercapai · ${reportModel.impUnitUnmetCount} perlu perhatian`,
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
  if (reportModel.inmMeasuredCount < reportModel.inmList.length) {
    autoSystemActions.push(
      `Kelengkapan input PIC data: ${reportModel.inmList.length - reportModel.inmMeasuredCount} indikator INM belum terinput pada ${period.shortPeriodTitle}.`,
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
    { jenis: "KPC", jumlah: reportModel.ikp.totals.kpc },
    { jenis: "KNC", jumlah: reportModel.ikp.totals.knc },
    { jenis: "KTC", jumlah: reportModel.ikp.totals.ktc },
    { jenis: "KTD", jumlah: reportModel.ikp.totals.ktd },
    { jenis: "Sentinel", jumlah: reportModel.ikp.totals.sentinel },
  ];

  const priorityRisks: PresentationRiskItem[] = reportModel.priorityRisks
    .slice(0, 5)
    .map((r, idx) => ({
      no: idx + 1,
      pernyataan: r.prioritas || "-",
      unit: r.pemilik || "-",
      skor: r.status || "-",
      kontrol: r.pengendalian || "-",
    }));

  const slides: PresentationSlideMeta[] = [
    {
      index: 1,
      id: "slide-1-cover",
      navTitle: "Sampul Rapat",
      title: rapatRecord.judulRapat || "Rapat Evaluasi Capaian Mutu Rumah Sakit",
      subtitle: `${period.coverPeriodBanner} · UOBK RSUD AL-MULK Kota Sukabumi`,
      speakerNotes: `Selamat pagi/siang Bapak Direktur dan seluruh jajaran. Hari ini kita membahas evaluasi capaian indikator mutu periode ${period.shortPeriodTitle} (${period.rangeLabel}).`,
    },
    {
      index: 2,
      id: "slide-2-executive",
      navTitle: "Ringkasan Eksekutif",
      title: "Agenda Pertemuan & Ringkasan Eksekutif Capaian Mutu",
      subtitle: `Rekapitulasi menyeluruh capaian mutu periode ${period.rangeLabel}`,
      speakerNotes: `Ringkasan eksekutif: INM ${fmtPct(reportModel.inmPct)}, IMP-RS ${fmtPct(reportModel.impRsPct)}, IMP-Unit ${fmtPct(reportModel.impUnitPct)}, dan SPM ${fmtPct(reportModel.spmPct)}.`,
    },
    {
      index: 3,
      id: "slide-3-inm-1",
      navTitle: "INM (1–7)",
      title: "Capaian Indikator Nasional Mutu (INM 1 – INM 7)",
      subtitle: `Perbandingan realisasi ${period.shortPeriodTitle} terhadap standar Kemenkes`,
      speakerNotes: "Paparkan capaian INM 1 hingga INM 7 beserta indikator yang sudah melampaui target dan yang masih perlu intervensi.",
    },
    {
      index: 4,
      id: "slide-4-inm-2",
      navTitle: "INM (8–13)",
      title: "Capaian Indikator Nasional Mutu (INM 8 – INM 13)",
      subtitle: `Total tercapai ${reportModel.inmMetCount} dari ${reportModel.inmMeasuredCount} INM terukur (${fmtPct(reportModel.inmPct)})`,
      speakerNotes: "Lanjutkan pemaparan INM 8 sampai INM 13 dan tekankan tindak lanjut untuk indikator di bawah target.",
    },
    {
      index: 5,
      id: "slide-5-imprs",
      navTitle: "IMP-RS & SKP",
      title: "Indikator Mutu Prioritas Rumah Sakit (IMP-RS & SKP 1–6)",
      subtitle: `Capaian ${reportModel.impRsMetCount}/${reportModel.impRsMeasuredCount} indikator terukur (${fmtPct(reportModel.impRsPct)})`,
      speakerNotes: "Uraikan pencapaian enam Sasaran Keselamatan Pasien (SKP 1–6) serta indikator prioritas rumah sakit.",
    },
    {
      index: 6,
      id: "slide-6-impunit",
      navTitle: "IMP-Unit",
      title: "Capaian Indikator Mutu Prioritas Unit (IMP-Unit)",
      subtitle: `${reportModel.impUnitMetCount} indikator tercapai · ${reportModel.impUnitUnmetCount} indikator perlu pembinaan`,
      speakerNotes: "Soroti unit dengan capaian terbaik sekaligus daftar indikator unit yang belum mencapai standar untuk dibahas bersama Kepala Ruangan.",
    },
    {
      index: 7,
      id: "slide-7-ppi",
      navTitle: "Mutu PPI & HAIs",
      title: "Pencegahan & Pengendalian Infeksi (PPI) & Surveilans HAIs",
      subtitle: `Hand Hygiene ${fmtPct(reportModel.ppiData.hhCurrAvg)} · Kepatuhan APD ${fmtPct(reportModel.ppiData.apdCurrAvg)}`,
      speakerNotes: "Sampaikan tren kepatuhan kebersihan tangan, penggunaan APD, serta angka insiden HAIs (Phlebitis, ISK, Decubitus, VAP, IDO).",
    },
    {
      index: 8,
      id: "slide-8-spm-cp",
      navTitle: "SPM & PPK/CP",
      title: "Standar Pelayanan Minimal (SPM), Clinical Pathway & Rawat Inap",
      subtitle: `SPM tercapai ${reportModel.spmMetCount}/${reportModel.spmMeasuredCount} (${fmtPct(reportModel.spmPct)}) · PPK/CP ${fmtPct(reportModel.cpEvaluation.currPeriodAvg)}`,
      speakerNotes: "Tinjau ketercapaian SPM pada bidang Yanmed, Penunjang, dan Administrasi serta kepatuhan PPK/CP dan efisiensi tempat tidur.",
    },
    {
      index: 9,
      id: "slide-9-ikp-risiko",
      navTitle: "IKP & Risiko",
      title: "Keselamatan Pasien (IKP), Budaya Keselamatan & Risiko Prioritas",
      subtitle: `Total ${reportModel.ikp.totals.total} laporan IKP · ${priorityRisks.length} profil risiko prioritas RS`,
      speakerNotes: "Bahasan insiden keselamatan pasien (tanpa menyalahkan/non-blaming), skor budaya keselamatan, serta pengendalian risiko prioritas.",
    },
    {
      index: 10,
      id: "slide-10-rtl",
      navTitle: "RTL & Penutup",
      title: "Rekomendasi Strategis & Rencana Tindak Lanjut (RTL)",
      subtitle: `Kesimpulan rapat & arahan tindak lanjut ${period.shortPeriodTitle}`,
      speakerNotes: "Tutup paparan dengan kesepakatan rencana tindak lanjut, penanggung jawab (PIC), dan tenggat evaluasi pada rapat berikutnya.",
    },
  ];

  return {
    meta: {
      hospitalName: "UOBK RSUD AL-MULK",
      hospitalSubtitle: "DINAS KESEHATAN PEMERINTAH KOTA SUKABUMI",
      meetingTitle: rapatRecord.judulRapat || "Rapat Evaluasi Capaian Indikator Mutu",
      meetingCategory: rapatRecord.kategoriRapat || "Triwulan",
      meetingDateFormatted: formatIndonesianDateWithDay(rapatRecord.tanggalRapat),
      meetingLocation: rapatRecord.tempatRapat || "Ruang Pertemuan Lantai 2",
      meetingTime: rapatRecord.waktuRapat || "Pukul 09:00 WIB s.d Selesai",
      periodTitle: period.shortPeriodTitle,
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
    inmSummary: {
      met: reportModel.inmMetCount,
      measured: reportModel.inmMeasuredCount,
      total: reportModel.inmList.length,
      pctText: fmtPct(reportModel.inmPct),
      unmetTitles: inmUnmetTitles,
    },
    impRsRows,
    impRsSummary: {
      met: reportModel.impRsMetCount,
      measured: reportModel.impRsMeasuredCount,
      total: reportModel.impRsList.length,
      pctText: fmtPct(reportModel.impRsPct),
    },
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
