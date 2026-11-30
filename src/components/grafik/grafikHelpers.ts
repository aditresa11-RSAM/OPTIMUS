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

function buildDomainGuidance(
  profile: IndicatorProfile,
  periodMeta: GrafikPeriodMeta,
): {
  rekomendasiList: string[];
  rtlItems: GrafikRtlItem[];
  pdsa: GrafikPdsa;
} {
  const title = profile.indicator_title || "";
  const lower = title.toLowerCase();
  const cat = normalizeCategory(profile.category);
  const picDefault = (profile.person_responsible || "").trim() || "Kepala Unit & Komite Mutu";
  const nextEvalWindow =
    periodMeta.shortPeriod === "Bulanan"
      ? "Bulan berikutnya (maks. tanggal 5)"
      : `Awal periode ${periodMeta.shortPeriod} berikutnya`;

  if (lower.includes("kebersihan tangan") || lower.includes("hand hygiene")) {
    return {
      rekomendasiList: [
        "Melaksanakan audit observasi kepatuhan hand hygiene minimal 100 momen per unit setiap bulan.",
        "Mengadakan refresh training WHO Five Moments & 6 langkah cuci tangan bagi seluruh profesi pemberi asuhan.",
        "Memastikan ketersediaan handrub di setiap bed, koridor pelayanan, dan wastafel dengan sabun antiseptik.",
        "Memberikan umpan balik (feedback) capaian kepatuhan cuci tangan per profesi pada rapat mutu unit.",
      ],
      rtlItems: [
        {
          kegiatan: "Audit langsung 5 momen kebersihan tangan dan kepatuhan pemasangan handrub di area klinis",
          pic: "Komite PPI / IPCN & PIC Data Unit",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Refresh training & coaching one-on-one untuk unit dengan capaian < 85%",
          pic: picDefault,
          targetWaktu: "Mingguan (setiap apel unit)",
        },
        {
          kegiatan: "Monitoring stok handrub dan kelengkapan media edukasi cuci tangan",
          pic: "IPCN & IPSRS / Logistik",
          targetWaktu: nextEvalWindow,
        },
      ],
      pdsa: {
        plan: "Meningkatkan kepatuhan kebersihan tangan petugas sesuai target nasional ≥ 85% melalui edukasi dan ketersediaan fasilitas.",
        do: "Sosialisasi ulang 5 momen cuci tangan, pengecekan titik handrub setiap shift, dan observasi harian oleh IPCN/IPCLN.",
        study: "Mengevaluasi persentase kepatuhan kebersihan tangan per unit serta mengidentifikasi momen dengan kepatuhan terendah.",
        action: "Menjadikan supervisi kepatuhan kebersihan tangan dan pengisian formulir observasi harian sebagai prosedur tetap unit.",
      },
    };
  }

  if (lower.includes("apd") || lower.includes("alat pelindung diri")) {
    return {
      rekomendasiList: [
        "Melakukan audit kepatuhan penggunaan dan pelepasan APD sesuai level risiko paparan transmisi.",
        "Memastikan kecukupan stok APD standar (sarung tangan, masker, gown, apron) pada setiap troli tindakan.",
        "Memasang panduan visual donning & doffing APD di area isolasi, IGD, IBS, dan laboratorium.",
      ],
      rtlItems: [
        {
          kegiatan: "Observasi kepatuhan penggunaan APD pada tindakan risiko kontak/droplet/airborne",
          pic: "Komite PPI & Kepala Ruangan",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Rekonsiliasi kebutuhan stok harian APD antara unit pelayanan dengan bagian pengadaan",
          pic: "Logistik Farmasi & PPI",
          targetWaktu: "Setiap awal pekan",
        },
      ],
      pdsa: {
        plan: "Mempertahankan dan mencapai kepatuhan penggunaan APD 100% sesuai indikasi risiko paparan.",
        do: "Melaksanakan simulasi donning & doffing APD, penyediaan stok siap pakai, dan teguran edukatif langsung di lapangan.",
        study: "Menganalisis catatan ketidakpatuhan APD berdasarkan jenis profesi dan ketersediaan logistik.",
        action: "Standarisasi pengecekan kelengkapan APD dalam checklist operan shift perawat/petugas.",
      },
    };
  }

  if (lower.includes("identifikasi") || lower.includes("gelang")) {
    return {
      rekomendasiList: [
        "Melakukan audit kepatuhan verifikasi minimal dua identitas (Nama & Tanggal Lahir / No. RM) sebelum tindakan dan pemberian obat.",
        "Memastikan kelengkapan pemasangan gelang identitas pasien sejak dari Admisi/IGD hingga ruang rawat inap.",
        "Meningkatkan supervisi kepatuhan identifikasi saat serah terima pasien antar unit.",
      ],
      rtlItems: [
        {
          kegiatan: "Audit acak kepatuhan verifikasi dua identitas pada pemberian obat, darah, dan pengambilan sampel",
          pic: "Sub Komite Keselamatan Pasien & Kepala Unit",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Monitoring ketersediaan printer dan pita gelang identitas di TPPRI/IGD",
          pic: "Unit Rekam Medis & IPSRS",
          targetWaktu: "Berkala mingguan",
        },
      ],
      pdsa: {
        plan: "Mencapai kepatuhan identifikasi pasien 100% sebelum setiap prosedur klinis dan diagnostik.",
        do: "Bedside teaching verifikasi aktif identitas pasien ('sebutkan nama dan tanggal lahir') kepada petugas baru & jaga.",
        study: "Mengukur capaian bulanan serta memantau kejadian nyaris cedera (KNC) salah identifikasi.",
        action: "Menetapkan zero tolerance dan audit berkala identifikasi pasien sebagai bagian KPI ruang rawat.",
      },
    };
  }

  if (lower.includes("waktu tunggu") || lower.includes("response time") || lower.includes("seksio") || lower.includes("tanggap") || lower.includes("operasi")) {
    return {
      rekomendasiList: [
        "Melakukan pemetaan bottleneck alur pelayanan dari pendaftaran, asesmen awal, hingga tindakan medis.",
        "Mengoptimalkan ketepatan jam mulai praktik dokter dan kesiapan tim emergensi/kamar operasi.",
        "Mempercepat distribusi rekam medis serta pemanfaatan antrean dan e-RM secara terintegrasi.",
      ],
      rtlItems: [
        {
          kegiatan: "Evaluasi ketepatan waktu mulai pelayanan poli/unit dan sinkronisasi jadwal DPJP serta petugas triage",
          pic: "Ka. Sie Yanmed & Kepala Unit Terkait",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Monitoring respon time alur pasien prioritas/emergensi dan kelengkapan penunjang pra-tindakan",
          pic: picDefault,
          targetWaktu: "Harian & rekap bulanan",
        },
      ],
      pdsa: {
        plan: "Mengurangi keterlambatan waktu layanan klinis sehingga memenuhi standar waktu tanggap mutu rumah sakit.",
        do: "Penataan ulang alur fast-track layanan prioritas, koordinasi jadwal tim operasi/poli, dan aktivasi notifikasi antrean.",
        study: "Membandingkan rerata waktu pelayanan serta jumlah kasus yang melampaui ambang batas setiap bulan.",
        action: "Menjadikan pemantauan waktu tunggu berbasis timestamp aplikasi sebagai indikator evaluasi bulanan bidang Yanmed.",
      },
    };
  }

  if (lower.includes("visite") || lower.includes("formularium") || lower.includes("alur klinis") || lower.includes("clinical pathway") || lower.includes("kritis")) {
    return {
      rekomendasiList: [
        "Berkoordinasi dengan Komite Medik dan DPJP mengenai kedisiplinan jam visite, kepatuhan Fornas, dan kepatuhan PPK/CP.",
        "Mengoptimalkan peran perawat/admin ruangan dalam mengingatkan jadwal pelaporan dan verifikasi klinis.",
        "Melakukan audit kepatuhan rekam medis dan feedback langsung bersama bidang Yanmed & Farmasi.",
      ],
      rtlItems: [
        {
          kegiatan: "Koordinasi dan umpan balik capaian kepatuhan ke Komite Medik / SMF / Farmasi",
          pic: "Ketua Komite Mutu & Ka. Sie Yanmed",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Audit rekam medis berkala serta monitoring stok obat formularium dan pelaporan nilai kritis",
          pic: picDefault,
          targetWaktu: "Bulanan",
        },
      ],
      pdsa: {
        plan: `Meningkatkan kepatuhan klinis pada indikator ${title} sesuai regulasi dan standar operasional RS.`,
        do: "Sosialisasi kesepakatan mutu di rapat staf medik fungsional, pengawasan aktif oleh kepala unit dan penunjang.",
        study: "Menelaah penyimpangan kepatuhan pada setiap kasus tidak patuh selama periode berjalan.",
        action: "Integrasi capaian indikator klinis ke dalam evaluasi kinerja berkala Komite Medik dan Komite Mutu.",
      },
    };
  }

  if (lower.includes("jatuh") || lower.includes("komplain") || lower.includes("kepuasan") || cat === "IKP") {
    return {
      rekomendasiList: [
        "Memperkuat skrining risiko pasien jatuh, respons cepat penanganan keluhan, serta komunikasi terapeutik kepada pasien/keluarga.",
        "Melakukan pengawasan kelengkapan edukasi pengaman tempat tidur, penanda kuning risiko jatuh, dan survei kepuasan layanan.",
        "Melaksanakan pembahasan akar masalah atas setiap keluhan/insiden melalui forum mutu lintas unit.",
      ],
      rtlItems: [
        {
          kegiatan: "Audit asesmen awal & ulang risiko jatuh serta verifikasi penandaan pasien berisiko tinggi",
          pic: "Tim Keselamatan Pasien & Kepala Ruangan",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Respon cepat tindak lanjut komplain (≤ 2x24 jam) dan peningkatan mutu pelayanan frontliner",
          pic: `Humas / PKRS & ${picDefault}`,
          targetWaktu: "Sesuai kejadian & rekap bulanan",
        },
      ],
      pdsa: {
        plan: "Menjamin keselamatan, kenyamanan, dan kepuasan pasien selama proses pelayanan rawat jalan maupun rawat inap.",
        do: "Pelaksanaan asesmen risiko terstandar, edukasi aktif pasien/keluarga, dan pemantauan kotak saran/survei IKM.",
        study: "Evaluasi tren capaian bulanan dan analisis penyebab keluhan/insiden untuk menentukan prioritas perbaikan.",
        action: "Standarisasi respons layanan berorientasi pasien dan monitoring rutin oleh Tim Mutu & PKRS.",
      },
    };
  }

  return {
    rekomendasiList: [
      `Melakukan evaluasi hambatan pencapaian indikator "${title}" bersama kepala unit dan PIC Data.`,
      "Melaksanakan validasi kelengkapan pencatatan numerator dan denominator pada aplikasi OPTIMUS sebelum tanggal 5.",
      "Melakukan pendampingan implementasi SOP dan supervisi langsung oleh bidang penunjang/pelayanan.",
    ],
    rtlItems: [
      {
        kegiatan: `Validasi data harian dan pembinaan kepatuhan SOP terkait indikator ${title}`,
        pic: picDefault,
        targetWaktu: nextEvalWindow,
      },
      {
        kegiatan: "Pelaporan hasil evaluasi dan tindak lanjut pada Rapat Koordinasi Tim Mutu berkala",
        pic: "Komite Mutu & Kepala Unit Terkait",
        targetWaktu: `Akhir ${periodMeta.shortPeriod}`,
      },
    ],
    pdsa: {
      plan: `Merumuskan langkah perbaikan terukur untuk menjaga dan meningkatkan capaian "${title}".`,
      do: `Pelaksanaan sosialisasi instruksi kerja, pencatatan harian oleh ${picDefault}, dan pengawasan kepala unit.`,
      study: `Analisis tren capaian ${periodMeta.longPeriodName} untuk mengidentifikasi unit dengan kesenjangan target.`,
      action: "Menetapkan hasil evaluasi sebagai acuan perbaikan berkelanjutan dalam siklus mutu periode selanjutnya.",
    },
  };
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
  const overallAgg = hasData ? aggregateEntriesCapaian(periodAllInputs) : { capaian: 0 };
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
  const opTargetText = targetDisplay || (isReverse ? `≤ ${parsedTargetOverall}%` : `≥ ${parsedTargetOverall}%`);
  const title = profile.indicator_title || "Indikator Mutu";

  let analisa = "";
  if (!hasData) {
    analisa = `Belum terdapat data observasi yang diinputkan untuk indikator "${title}" pada ${periodMeta.longPeriodName}. Silakan melakukan penginputan data melalui Menu Input Data oleh PIC Unit terkait agar capaian, tren bulanan, dan status pencapaian target (${opTargetText}) dapat termonitor secara real-time.`;
  } else {
    const gapVal = Math.abs(avgCap - parsedTargetOverall).toFixed(1);
    const gapStr = gapVal.endsWith(".0") ? gapVal.slice(0, -2) : gapVal;
    const measuredParts = monthlyCells
      .filter((c) => c.capaian !== null)
      .map((c) => `${c.shortName} (${c.displayValue})`)
      .join(", ");

    if (status === "Tercapai") {
      analisa = `Berdasarkan pemantauan ${periodMeta.longPeriodName} (${measuredParts}), akumulasi capaian indikator "${title}" tercatat sebesar ${avgCap}%, telah memenuhi standar target ${opTargetText}.\n\nHasil ini mencerminkan kepatuhan dan konsistensi pelaksanaan SOP di unit pelayanan. Monitoring berkala tetap dijalankan untuk mempertahankan mutu pelayanan yang optimal.`;
    } else if (status === "Mendekati Target") {
      analisa = `Capaian indikator "${title}" pada ${periodMeta.longPeriodName} (${measuredParts}) memperoleh akumulasi ${avgCap}%. Nilai ini mendekati target ${opTargetText} dengan selisih (gap) sebesar ${gapStr}%.\n\nDiperlukan penguatan supervisi lapangan dan pembinaan berjenjang pada unit dengan capaian fluktuatif agar target dapat tercapai 100% pada periode berikutnya.`;
    } else {
      analisa = `Pada ${periodMeta.longPeriodName} (${measuredParts}), akumulasi capaian indikator "${title}" sebesar ${avgCap}%, masih berada ${gapStr}% ${isReverse ? "di atas ambang batas" : "di bawah"} target standar (${opTargetText}).\n\nDiperlukan evaluasi akar masalah bersama kepala unit dan Komite Mutu serta pelaksanaan rencana tindak lanjut dan siklus PDSA secara terstruktur.`;
    }
  }

  const guidance = buildDomainGuidance(profile, periodMeta);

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
    analisa,
    rekomendasiList: guidance.rekomendasiList,
    rtlItems: guidance.rtlItems,
    pdsa: guidance.pdsa,
    longPeriodName: periodMeta.longPeriodName,
  };
}
