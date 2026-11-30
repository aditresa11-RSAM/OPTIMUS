import {
  aggregateEntriesCapaian,
  evaluateAchievementStatus,
  normalizeCategory,
} from "@/lib/mutuSync";
import type { DataMutuPayload, IndicatorProfile } from "@/store/useStore";
import type {
  GrafikMonthlyCell,
  GrafikPdsa,
  GrafikPeriodMeta,
  GrafikRtlItem,
} from "./grafikHelpers";

export type GrafikEvalStatus =
  | "Tercapai"
  | "Mendekati Target"
  | "Belum Tercapai"
  | "Belum Ada Data";

export interface GrafikUnitStat {
  unit: string;
  capaian: number;
  numeratorTotal: number;
  denominatorTotal: number;
  count: number;
  isSuccess: boolean;
}

export interface GrafikRealtimeStats {
  measuredCells: GrafikMonthlyCell[];
  unmeasuredCells: GrafikMonthlyCell[];
  metMonths: GrafikMonthlyCell[];
  unmetMonths: GrafikMonthlyCell[];
  bestCell: GrafikMonthlyCell | null;
  worstCell: GrafikMonthlyCell | null;
  trendText: string;
  gapNum: number;
  gapText: string;
  avgCapText: string;
  unitStats: GrafikUnitStat[];
  compliantUnits: GrafikUnitStat[];
  laggingUnits: GrafikUnitStat[];
  hasNumeratorDenominator: boolean;
  numeratorTotal: number;
  denominatorTotal: number;
  inputCount: number;
}

export interface GrafikAnalysisInput {
  profile: IndicatorProfile;
  periodMeta: GrafikPeriodMeta;
  monthlyCells: GrafikMonthlyCell[];
  periodAllInputs: DataMutuPayload[];
  hasData: boolean;
  avgCap: number;
  targetNum: number;
  opTargetText: string;
  isReverse: boolean;
  status: GrafikEvalStatus;
  numeratorTotal: number;
  denominatorTotal: number;
  inputCount: number;
}

export interface GrafikAnalysisOutput {
  analisa: string;
  rekomendasiList: string[];
  rtlItems: GrafikRtlItem[];
  pdsa: GrafikPdsa;
}

interface IndicatorDomainSpec {
  key: string;
  standardRef: string;
  clinicalScope: string;
  successDriver: string;
  fluctuationCause: string;
  picPrimary: string;
  rekomendasi: (ctx: GrafikAnalysisInput, stats: GrafikRealtimeStats) => string[];
  rtl: (
    ctx: GrafikAnalysisInput,
    stats: GrafikRealtimeStats,
    nextEvalWindow: string,
  ) => GrafikRtlItem[];
  pdsa: (
    ctx: GrafikAnalysisInput,
    stats: GrafikRealtimeStats,
  ) => Pick<GrafikPdsa, "plan" | "do" | "study" | "action">;
}

export function formatIdDecimal(val: number): string {
  const fixed = parseFloat(val.toFixed(1));
  return Number.isInteger(fixed)
    ? String(fixed)
    : fixed.toFixed(1).replace(".", ",");
}

function formatIdInteger(val: number): string {
  return Math.round(val).toLocaleString("id-ID");
}

function formatUnitList(units: GrafikUnitStat[], includeValue = false): string {
  if (units.length === 0) return "";
  const top = units.slice(0, 4).map((u) =>
    includeValue ? `${u.unit} (${formatIdDecimal(u.capaian)}%)` : u.unit,
  );
  const rest = units.length - top.length;
  if (rest > 0) {
    return `${top.join(", ")}, serta ${rest} unit lainnya`;
  }
  if (top.length === 1) return top[0];
  if (top.length === 2) return `${top[0]} dan ${top[1]}`;
  return `${top.slice(0, -1).join(", ")}, dan ${top[top.length - 1]}`;
}

function getFocusUnitPhrase(stats: GrafikRealtimeStats, fallback = "unit pelayanan terkait"): string {
  if (stats.laggingUnits.length > 0) {
    return `unit prioritas (${formatUnitList(stats.laggingUnits, true)})`;
  }
  if (stats.compliantUnits.length > 0) {
    return `seluruh unit pelapor (${formatUnitList(stats.compliantUnits)})`;
  }
  return fallback;
}

function getWeakMonthPhrase(
  stats: GrafikRealtimeStats,
  isReverse: boolean,
): string {
  if (!stats.worstCell || stats.worstCell.capaian === null) return "";
  if (stats.worstCell.colorStatus === "green") return "";
  const label = isReverse ? "lonjakan tertinggi" : "capaian terendah";
  return `khususnya menindaklanjuti ${label} pada bulan ${stats.worstCell.monthName} (${formatIdDecimal(stats.worstCell.capaian)}%)`;
}

export function extractRealtimeStats(ctx: GrafikAnalysisInput): GrafikRealtimeStats {
  const measuredCells = ctx.monthlyCells.filter((c) => c.capaian !== null);
  const unmeasuredCells = ctx.monthlyCells.filter((c) => c.capaian === null);
  const metMonths = measuredCells.filter((c) => c.colorStatus === "green");
  const unmetMonths = measuredCells.filter((c) => c.colorStatus !== "green");

  let bestCell: GrafikMonthlyCell | null = null;
  let worstCell: GrafikMonthlyCell | null = null;

  for (const cell of measuredCells) {
    if (cell.capaian === null) continue;
    if (!bestCell || bestCell.capaian === null) {
      bestCell = cell;
    } else if (
      ctx.isReverse
        ? cell.capaian < bestCell.capaian
        : cell.capaian > bestCell.capaian
    ) {
      bestCell = cell;
    }

    if (!worstCell || worstCell.capaian === null) {
      worstCell = cell;
    } else if (
      ctx.isReverse
        ? cell.capaian > worstCell.capaian
        : cell.capaian < worstCell.capaian
    ) {
      worstCell = cell;
    }
  }

  let trendText = "";
  if (measuredCells.length === 1) {
    const only = measuredCells[0];
    trendText = `pengamatan baru tercatat pada bulan ${only.monthName} dengan nilai ${formatIdDecimal(only.capaian ?? 0)}%`;
  } else if (measuredCells.length >= 2) {
    const first = measuredCells[0];
    const last = measuredCells[measuredCells.length - 1];
    const values = measuredCells.map((c) => c.capaian ?? 0);
    const spread = Math.max(...values) - Math.min(...values);
    const delta = (last.capaian ?? 0) - (first.capaian ?? 0);
    const absDeltaStr = formatIdDecimal(Math.abs(delta));
    const spreadStr = formatIdDecimal(spread);

    if (spread <= 1.5) {
      trendText = `pergerakan tren bulanan relatif stabil dan konsisten pada rentang ${formatIdDecimal(Math.min(...values))}%–${formatIdDecimal(Math.max(...values))}%`;
    } else if (!ctx.isReverse && delta >= 3) {
      trendText = `tren bulanan menunjukkan arah peningkatan progresif sebesar +${absDeltaStr}% dari bulan ${first.monthName} (${formatIdDecimal(first.capaian ?? 0)}%) hingga ${last.monthName} (${formatIdDecimal(last.capaian ?? 0)}%)`;
    } else if (!ctx.isReverse && delta <= -3) {
      trendText = `tren bulanan menunjukkan kecenderungan penurunan sebesar -${absDeltaStr}% dari bulan ${first.monthName} (${formatIdDecimal(first.capaian ?? 0)}%) menuju ${last.monthName} (${formatIdDecimal(last.capaian ?? 0)}%)`;
    } else if (ctx.isReverse && delta <= -1) {
      trendText = `tren bulanan menunjukkan perbaikan berupa penurunan angka deviasi sebesar -${absDeltaStr}% dari bulan ${first.monthName} (${formatIdDecimal(first.capaian ?? 0)}%) menjadi ${last.monthName} (${formatIdDecimal(last.capaian ?? 0)}%)`;
    } else if (ctx.isReverse && delta >= 1) {
      trendText = `tren bulanan menunjukkan peningkatan angka deviasi sebesar +${absDeltaStr}% dari bulan ${first.monthName} (${formatIdDecimal(first.capaian ?? 0)}%) menjadi ${last.monthName} (${formatIdDecimal(last.capaian ?? 0)}%)`;
    } else {
      trendText = `tren bulanan bersifat fluktuatif dengan rentang variasi ${spreadStr} poin persen, tercatat terbaik pada bulan ${bestCell?.monthName} (${formatIdDecimal(bestCell?.capaian ?? 0)}%) dan ${ctx.isReverse ? "tertinggi" : "terendah"} pada bulan ${worstCell?.monthName} (${formatIdDecimal(worstCell?.capaian ?? 0)}%)`;
    }
  }

  const unitGroups = new Map<string, DataMutuPayload[]>();
  for (const item of ctx.periodAllInputs) {
    const unitName = String(item.unit || "").trim();
    if (!unitName) continue;
    const list = unitGroups.get(unitName) || [];
    list.push(item);
    unitGroups.set(unitName, list);
  }

  const unitStats: GrafikUnitStat[] = [];
  for (const [unit, entries] of unitGroups.entries()) {
    const agg = aggregateEntriesCapaian(entries);
    const val = parseFloat(agg.capaian.toFixed(1));
    const evalRes = evaluateAchievementStatus(
      val,
      ctx.profile.target ?? ctx.targetNum,
      ctx.profile.reverse,
    );
    unitStats.push({
      unit,
      capaian: val,
      numeratorTotal: agg.numeratorTotal,
      denominatorTotal: agg.denominatorTotal,
      count: agg.count,
      isSuccess: evalRes.isSuccess,
    });
  }

  const compliantUnits = unitStats
    .filter((u) => u.isSuccess)
    .sort((a, b) => (ctx.isReverse ? a.capaian - b.capaian : b.capaian - a.capaian));
  const laggingUnits = unitStats
    .filter((u) => !u.isSuccess)
    .sort((a, b) => (ctx.isReverse ? b.capaian - a.capaian : a.capaian - b.capaian));

  const gapNum = Math.abs(ctx.avgCap - ctx.targetNum);

  return {
    measuredCells,
    unmeasuredCells,
    metMonths,
    unmetMonths,
    bestCell,
    worstCell,
    trendText,
    gapNum,
    gapText: formatIdDecimal(gapNum),
    avgCapText: formatIdDecimal(ctx.avgCap),
    unitStats,
    compliantUnits,
    laggingUnits,
    hasNumeratorDenominator: ctx.denominatorTotal > 0,
    numeratorTotal: ctx.numeratorTotal,
    denominatorTotal: ctx.denominatorTotal,
    inputCount: ctx.inputCount,
  };
}

function resolveIndicatorDomainSpec(profile: IndicatorProfile): IndicatorDomainSpec {
  const title = (profile.indicator_title || "").trim();
  const lower = title.toLowerCase();
  const cat = normalizeCategory(profile.category);
  const picProfile =
    (profile.person_responsible || "").trim() &&
    (profile.person_responsible || "").trim() !== "—"
      ? profile.person_responsible.trim()
      : "Kepala Unit & Komite Mutu";

  // 1. INM 1: Kebersihan Tangan
  if (lower.includes("kebersihan tangan") || lower.includes("hand hygiene")) {
    return {
      key: "hand_hygiene",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan, Permenkes No. 27 Tahun 2017 tentang PPI, serta Standar Akreditasi Rumah Sakit (STARKES) Bab PPI & SKP 5",
      clinicalScope:
        "kepatuhan pelaksanaan kebersihan tangan pada lima momen kritis (WHO Five Moments) oleh seluruh Profesi Pemberi Asuhan (PPA)",
      successDriver:
        "ketersediaan fasilitas handrub berbasis alkohol di titik layanan, disiplin teknik 6 langkah cuci tangan, serta pengawasan aktif IPCN/IPCLN",
      fluctuationCause:
        "tingginya beban pelayanan pada jam sibuk (terutama momen sebelum menyentuh pasien dan setelah menyentuh lingkungan pasien) serta belum meratanya kepatuhan lintas profesi",
      picPrimary: "Komite PPI (IPCN / IPCLN)",
      rekomendasi: (ctx, stats) => {
        const focus = getFocusUnitPhrase(stats, "seluruh unit rawat inap, rawat jalan, dan IGD");
        const weakMonth = getWeakMonthPhrase(stats, ctx.isReverse);
        return [
          `Melaksanakan audit observasi langsung kepatuhan kebersihan tangan berbasis WHO Five Moments minimal 200 peluang per bulan secara proporsional lintas profesi (dokter, perawat, bidan, dan penunjang) pada ${focus}.`,
          `Menjaga kesinambungan ketersediaan handrub berbasis alkohol di setiap tempat tidur pasien, troli tindakan, dan koridor pelayanan serta memastikan kelengkapan sabun antiseptik dan tisu sekali pakai pada setiap wastafel.`,
          `Menyelenggarakan refresh training dan edukasi langsung (bedside coaching) teknik 6 langkah cuci tangan bagi petugas dengan fokus pada momen dengan kepatuhan terendah${weakMonth ? `, ${weakMonth}` : ""}.`,
          `Menyampaikan umpan balik (feedback) capaian kepatuhan kebersihan tangan per profesi dan per ruangan secara transparan dalam rapat mutu bulanan serta menindaklanjuti deviasi terhadap standar nasional (${ctx.opTargetText}).`,
        ];
      },
      rtl: (ctx, stats, nextEvalWindow) => {
        const focus = getFocusUnitPhrase(stats, "unit layanan klinis");
        return [
          {
            kegiatan: `Melaksanakan observasi langsung kepatuhan 5 momen kebersihan tangan dengan formulir standar WHO pada ${focus} serta memvalidasi kelengkapan pencatatan peluang observasi.`,
            pic: "Komite PPI (IPCN & IPCLN)",
            targetWaktu: nextEvalWindow,
          },
          {
            kegiatan: `Melakukan inspeksi mingguan ketersediaan handrub, sabun cair antiseptik, dan poster panduan 6 langkah cuci tangan di seluruh titik pelayanan klinis.`,
            pic: "IPCLN & Logistik / IPSRS",
            targetWaktu: "Mingguan (setiap hari Senin)",
          },
          {
            kegiatan: `Mengadakan coaching one-on-one dan simulasi ulang kebersihan tangan bagi PPA pada unit dengan capaian di bawah standar ${ctx.opTargetText}.`,
            pic: `Kepala Ruangan & ${picProfile}`,
            targetWaktu: "Dua mingguan & evaluasi bulanan",
          },
          {
            kegiatan: `Mendokumentasikan rekapitulasi capaian per profesi dan melaporkannya pada rapat evaluasi bulanan Komite PPI dan Komite Mutu sebagai bahan perbaikan berkelanjutan.`,
            pic: "Ketua Komite PPI & Komite Mutu",
            targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod} berjalan`,
          },
        ];
      },
      pdsa: (ctx, stats) => ({
        plan: `Memastikan kepatuhan kebersihan tangan seluruh PPA mencapai dan bertahan di atas standar nasional (${ctx.opTargetText}) pada ${getFocusUnitPhrase(stats, "seluruh unit klinis")} melalui penguatan audit 5 momen dan ketersediaan fasilitas.`,
        do: "Melaksanakan observasi acak harian oleh IPCN/IPCLN, pengecekan titik handrub setiap pergantian shift, serta edukasi singkat pada apel ruangan.",
        study: `Mengevaluasi tren capaian ${ctx.periodMeta.longPeriodName} (akumulasi ${stats.avgCapText}%) per profesi dan per momen untuk memetakan akar ketidakpatuhan paling dominan.`,
        action: "Menetapkan audit kepatuhan kebersihan tangan dan pemenuhan titik handrub sebagai indikator pengawasan rutin kepala ruangan dalam siklus mutu berikutnya.",
      }),
    };
  }

  // 2. INM 2: Kepatuhan Penggunaan APD
  if (lower.includes("apd") || lower.includes("alat pelindung diri")) {
    return {
      key: "apd",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan, Permenkes No. 27 Tahun 2017 tentang PPI, serta STARKES Kemenkes RI Bab PPI",
      clinicalScope:
        "kepatuhan penggunaan dan pelepasan Alat Pelindung Diri (APD) sesuai indikasi risiko paparan transmisi kontak, droplet, dan airborne",
      successDriver:
        "kepatuhan petugas terhadap alur donning dan doffing APD, ketersediaan stok APD terstandar di setiap troli tindakan, serta konsistensi supervisi PPI",
      fluctuationCause:
        "ketidaklengkapan penggunaan jenis APD pada tindakan berisiko sedang hingga tinggi, faktor kenyamanan saat beban kerja meningkat, serta keterlambatan pengisian ulang stok di ruang tindakan",
      picPrimary: "Komite PPI & Kepala Ruangan",
      rekomendasi: (ctx, stats) => {
        const focus = getFocusUnitPhrase(stats, "area berisiko tinggi (IGD, IBS, ICU, isolasi, dan laboratorium)");
        return [
          `Melaksanakan audit kepatuhan pemakaian dan pelepasan (donning & doffing) APD secara ketat sesuai matriks risiko paparan transmisi (kontak, droplet, airborne) pada ${focus}.`,
          `Memastikan ketersediaan buffer stock APD standar (masker bedah/N95, sarung tangan medis, gown/apron, pelindung mata/wajah) pada setiap troli tindakan dan area isolasi tanpa kekosongan.`,
          `Memasang panduan visual urutan pemasangan dan pelepasan APD serta menyediakan tempat pembuangan limbah infeksius berkode warna sesuai standar PPI di seluruh titik tindakan.`,
          `Memberikan pembinaan edukatif langsung (spot correction) bagi petugas yang tidak patuh serta mengevaluasi kepatuhan APD terhadap standar nasional (${ctx.opTargetText}) dalam rapat koordinasi mutu.`,
        ];
      },
      rtl: (ctx, stats, nextEvalWindow) => {
        const focus = getFocusUnitPhrase(stats, "seluruh unit tindakan medis");
        return [
          {
            kegiatan: `Melakukan observasi kepatuhan penggunaan APD sesuai indikasi tindakan medis pada ${focus} serta mencatat jenis penyimpangan per profesi.`,
            pic: "Komite PPI (IPCN/IPCLN) & Kepala Unit",
            targetWaktu: nextEvalWindow,
          },
          {
            kegiatan: `Melaksanakan rekonsiliasi stok harian dan pengisian ulang paket APD standar antara ruang perawatan dengan Instalasi Farmasi/Logistik Medis.`,
            pic: "Kepala Ruangan & Logistik Farmasi",
            targetWaktu: "Mingguan (setiap awal pekan)",
          },
          {
            kegiatan: `Menyelenggarakan simulasi ulang prosedur donning dan doffing APD bagi petugas baru dan unit yang mengalami deviasi dari standar ${ctx.opTargetText}.`,
            pic: "Komite PPI & Diklat RS",
            targetWaktu: "Bulanan (jadwal in-house training)",
          },
          {
            kegiatan: `Mengintegrasikan pengecekan kelengkapan APD ke dalam daftar tilik serah terima shift serta melaporkan hasil evaluasi pada rapat Komite Mutu.`,
            pic: `Komite PPI & ${picProfile}`,
            targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
          },
        ];
      },
      pdsa: (ctx, stats) => ({
        plan: `Mewujudkan kepatuhan penggunaan APD sesuai indikasi risiko paparan mencapai standar nasional (${ctx.opTargetText}) guna meminimalkan risiko infeksi terkait pelayanan kesehatan (HAIs).`,
        do: `Menjalankan audit lapangan pada ${getFocusUnitPhrase(stats, "unit layanan klinis")}, verifikasi ketersediaan APD per shift, dan koreksi edukatif langsung di tempat.`,
        study: `Menganalisis capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) berdasarkan jenis tindakan dan profesi untuk mengidentifikasi celah kepatuhan.`,
        action: "Menjadikan kelengkapan APD pada troli tindakan dan audit kepatuhan bulanan sebagai standar operasional baku seluruh unit pelayanan.",
      }),
    };
  }

  // 3. INM 3: Kepatuhan Identifikasi Pasien
  if (lower.includes("identifikasi") || lower.includes("gelang")) {
    return {
      key: "identifikasi_pasien",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan, Permenkes No. 11 Tahun 2017 tentang Keselamatan Pasien, serta STARKES Kemenkes RI Sasaran Keselamatan Pasien 1 (SKP 1)",
      clinicalScope:
        "kepatuhan verifikasi aktif minimal dua identitas pasien (Nama Lengkap dan Tanggal Lahir/Nomor Rekam Medis) sebelum pemberian obat, produk darah, pengambilan spesimen, maupun tindakan medis/diagnostik",
      successDriver:
        "kedisiplinan petugas melakukan verifikasi verbal aktif dan pencocokan gelang identitas pasien sejak proses admisi hingga pelaksanaan tindakan klinis",
      fluctuationCause:
        "kebiasaan verifikasi pasif pada pasien yang sudah dikenal petugas, keterlambatan penggantian gelang identitas yang rusak/pudar, serta kurangnya konsistensi saat serah terima pasien antar unit",
      picPrimary: "Sub Komite Keselamatan Pasien & Kepala Unit",
      rekomendasi: (ctx, stats) => {
        const focus = getFocusUnitPhrase(stats, "unit admisi, IGD, rawat inap, farmasi, dan laboratorium");
        return [
          `Menegakkan kewajiban verifikasi aktif dengan pertanyaan terbuka ("Mohon sebutkan nama lengkap dan tanggal lahir Bapak/Ibu") serta pencocokan langsung pada gelang identitas sebelum setiap pemberian obat, transfusi, pengambilan spesimen, dan tindakan klinis di ${focus}.`,
          `Memastikan pemasangan gelang identitas pasien terpasang tepat dan terbaca jelas sejak pasien terdaftar di TPPRI/IGD, termasuk kesiapan printer dan pita gelang cadangan.`,
          `Melaksanakan audit acak kepatuhan identifikasi pasien pada seluruh momen krusial SKP 1 serta menindaklanjuti setiap temuan ketidakpatuhan terhadap target mutlak (${ctx.opTargetText}).`,
          `Memperkuat budaya keselamatan pasien (zero tolerance terhadap salah identifikasi) melalui sosialisasi ulang SPO identifikasi pada rapat unit dan pelaporan insiden KNC secara terbuka.`,
        ];
      },
      rtl: (ctx, stats, nextEvalWindow) => {
        const focus = getFocusUnitPhrase(stats, "ruang rawat inap, IGD, farmasi, dan laboratorium");
        return [
          {
            kegiatan: `Melaksanakan audit observasi acak verifikasi dua identitas pasien pada saat pemberian obat, tindakan medis, dan pengambilan sampel di ${focus}.`,
            pic: "Sub Komite Keselamatan Pasien & Kepala Ruangan",
            targetWaktu: nextEvalWindow,
          },
          {
            kegiatan: `Melakukan inspeksi rutin ketersediaan printer, tinta, dan gelang identitas (warna biru, merah muda, penanda alergi/jatuh) di Admisi/IGD.`,
            pic: "Unit Rekam Medis & IPSRS",
            targetWaktu: "Mingguan",
          },
          {
            kegiatan: `Melaksanakan bedside teaching dan supervisi verifikasi aktif identitas pasien pada serah terima pasien antar unit dan orientasi petugas baru.`,
            pic: `Kepala Unit Pelayanan & ${picProfile}`,
            targetWaktu: "Bulanan (terjadwal)",
          },
          {
            kegiatan: `Merekapitulasi capaian kepatuhan identifikasi pasien serta menelaah potensi kejadian nyaris cedera (KNC) untuk dilaporkan kepada Komite Mutu.`,
            pic: "Komite Mutu & Tim Keselamatan Pasien",
            targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
          },
        ];
      },
      pdsa: (ctx, stats) => ({
        plan: `Memastikan kepatuhan identifikasi pasien mencapai standar mutlak (${ctx.opTargetText}) sesuai SKP 1 untuk mencegah kesalahan medis, obat, maupun prosedur.`,
        do: `Supervisi langsung metode verifikasi aktif dua identitas pada ${getFocusUnitPhrase(stats, "seluruh unit layanan")} dan pengecekan fisik gelang identitas pasien harian.`,
        study: `Menelaah capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) per momen identifikasi guna mendeteksi proses pelayanan yang paling rawan terlewat.`,
        action: "Menetapkan kepatuhan verifikasi dua identitas sebagai kriteria wajib supervisi harian kepala ruangan dan indikator keselamatan pasien utama RS.",
      }),
    };
  }

  // 4. INM 4: Waktu Tanggap Seksio Sesarea Emergensi
  if (lower.includes("seksio") || lower.includes("sectio") || lower.includes("caesarea")) {
    return {
      key: "sc_emergensi",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan serta STARKES Kemenkes RI Bab PAB & Pelayanan PONEK",
      clinicalScope:
        "kecepatan waktu tanggap tindakan Seksio Sesarea (SC) emergensi kategori I sejak keputusan operasi ditetapkan hingga insisi dimulai (standar ≤ 30 menit)",
      successDriver:
        "kesiapsiagaan tim emergensi PONEK, aktivasi cepat kamar operasi (code obstetri), ketepatan koordinasi dokter obgyn-anestesi, serta ketersediaan paket obat dan instrumen siap pakai",
      fluctuationCause:
        "keterlambatan proses persetujuan tindakan (informed consent), antrean ruang operasi yang sedang terpakai, keterlambatan kesiapan darah/penunjang pra-bedah, maupun respon aktivasi tim anestesi/bedah",
      picPrimary: "Kepala Instalasi Bedah Sentral (IBS) & Tim PONEK",
      rekomendasi: (ctx, stats) => [
        `Mengoptimalkan aktivasi jalur cepat (code obstetri / fast-track) antara IGD/VK, IBS, Anestesi, dan Bank Darah begitu indikasi SC emergensi kategori I diputuskan agar insisi terlaksana ≤ 30 menit.`,
        `Menjaga kesiapan satu ruang operasi siaga beserta set instrumen dan troli obat anestesi emergensi 24 jam penuh guna mengeliminasi waktu tunggu persiapan ruang.`,
        `Melakukan audit rekam medis timestamp pada setiap kasus SC emergensi yang melampaui 30 menit untuk mengidentifikasi tahapan bottleneck (transfer pasien, informed consent, atau kesiapan tim).`,
        `Melaksanakan evaluasi rutin kepatuhan target nasional (${ctx.opTargetText}) bersama SMF Obgyn, SMF Anestesi, dan Bidang Pelayanan Medik setiap bulan${stats.worstCell && stats.worstCell.colorStatus !== "green" ? ` dengan fokus evaluasi pada bulan ${stats.worstCell.monthName}` : ""}.`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan simulasi aktivasi alur cepat (code obstetri) lintas unit VK/IGD–IBS–Anestesi–Laboratorium untuk memastikan respon time ≤ 30 menit.",
          pic: "Tim PONEK & Kepala IBS",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Melakukan pencatatan timestamp detail pada setiap kasus SC emergensi kategori I (jam keputusan, jam tiba OK, jam anestesi, jam insisi) dan mengaudit kasus > 30 menit.",
          pic: "PIC Data IBS & Ruang VK",
          targetWaktu: "Setiap kejadian & rekap bulanan",
        },
        {
          kegiatan: "Memastikan kesiapan paket emergensi SC (set bedah steril, troli anestesi, dan alur cepat ketersediaan darah) pada pengecekan setiap pergantian shift.",
          pic: "Penanggung Jawab Shift IBS & Farmasi",
          targetWaktu: "Harian (setiap shift)",
        },
        {
          kegiatan: "Melaporkan hasil audit waktu tanggap SC emergensi dan hambatan operasional pada Rapat Koordinasi Bidang Yanmed dan Komite Mutu.",
          pic: `Ka. Sie Pelayanan Medik & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Menjamin seluruh kasus Seksio Sesarea emergensi kategori I ditangani ≤ 30 menit sehingga capaian memenuhi target standar nasional (${ctx.opTargetText}).`,
        do: "Aktivasi jalur komunikasi cepat PONEK–IBS, penyediaan paket siap pakai, dan pemantauan timestamp pra-insisi secara real-time.",
        study: `Menganalisis capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) beserta rincian selisih menit pada setiap kasus yang melebihi batas 30 menit.`,
        action: "Membakukan SOP alur fast-track SC emergensi dan menjadikan audit timestamp sebagai mekanisme kontrol mutu wajib di IBS dan VK.",
      }),
    };
  }

  // 5. INM 5: Waktu Tunggu Rawat Jalan
  if (lower.includes("waktu tunggu") && lower.includes("rawat jalan")) {
    return {
      key: "waktu_tunggu_rajal",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan serta Kepmenkes RI No. 129/Menkes/SK/II/2008 tentang Standar Pelayanan Minimal Rumah Sakit",
      clinicalScope:
        "ketepatan waktu tunggu pelayanan rawat jalan sejak pasien kontak dengan petugas pendaftaran hingga mendapatkan pemeriksaan dokter spesialis/umum di poliklinik (standar ≤ 60 menit)",
      successDriver:
        "kedisiplinan jam mulai praktik DPJP di poliklinik, optimalisasi sistem pendaftaran dan antrean digital, serta kelancaran akses Rekam Medis Elektronik (e-RM)",
      fluctuationCause:
        "penumpukan kunjungan pasien pada jam puncak pagi hari, keterlambatan kehadiran dokter praktik akibat jadwal visite rawat inap/operasi yang bersamaan, serta waktu tunggu asesmen awal keperawatan di poli",
      picPrimary: "Kepala Instalasi Rawat Jalan & Bidang Yanmed",
      rekomendasi: (ctx, stats) => {
        const focus = getFocusUnitPhrase(stats, "poliklinik dengan volume kunjungan tinggi");
        return [
          `Mengoptimalkan kedisiplinan jam mulai praktik DPJP sesuai jadwal resmi poliklinik serta melakukan sinkronisasi antara jadwal visite rawat inap, jadwal operasi, dan jam pelayanan rawat jalan pada ${focus}.`,
          `Memperkuat pemanfaatan pendaftaran antrean daring (Mobile JKN / anjungan mandiri) dan integrasi Rekam Medis Elektronik (e-RM) guna memangkas waktu administrasi pendaftaran.`,
          `Menata ulang pembagian beban tugas perawat poliklinik pada jam puncak kunjungan untuk mempercepat asesmen awal pasien sebelum masuk ruang pemeriksaan dokter.`,
          `Melaksanakan pemantauan timestamp waktu tunggu berbasis SIMRS secara berkala dan menyampaikan umpan balik per poliklinik guna mencapai/mempertahankan standar nasional (${ctx.opTargetText}).`,
        ];
      },
      rtl: (ctx, stats, nextEvalWindow) => {
        const focus = getFocusUnitPhrase(stats, "poliklinik rawat jalan");
        return [
          {
            kegiatan: `Melaksanakan monitoring harian ketepatan jam mulai pelayanan poliklinik dan rekapitulasi waktu tunggu pasien (≤ 60 menit) pada ${focus}.`,
            pic: "Kepala Instalasi Rawat Jalan & PIC Data",
            targetWaktu: nextEvalWindow,
          },
          {
            kegiatan: "Berkoordinasi dengan Bidang Pelayanan Medik dan Komite Medik untuk penyesuaian jadwal praktik DPJP yang beririsan dengan visite atau jadwal tindakan kamar operasi.",
            pic: "Ka. Sie Yanmed & Ketua Komite Medik",
            targetWaktu: "Bulanan (rapat koordinasi SMF)",
          },
          {
            kegiatan: "Mengevaluasi kinerja antrean pendaftaran dan kesiapan sistem e-RM/jaringan pada jam sibuk pagi hari bersama Unit Rekam Medis dan Tim SIMRS/IT.",
            pic: "Unit Rekam Medis & Tim IT / SIMRS",
            targetWaktu: "Dua mingguan",
          },
          {
            kegiatan: "Menyajikan laporan perbandingan waktu tunggu antar poliklinik dan tindak lanjut percepatan layanan pada rapat evaluasi Komite Mutu.",
            pic: `Komite Mutu & ${picProfile}`,
            targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
          },
        ];
      },
      pdsa: (ctx, stats) => ({
        plan: `Memastikan waktu tunggu pelayanan rawat jalan ≤ 60 menit mencapai target standar nasional (${ctx.opTargetText}) melalui ketepatan jadwal praktik dan efisiensi alur antrean.`,
        do: "Aktivasi monitoring jam buka poliklinik, percepatan asesmen awal perawat, dan optimalisasi pendaftaran digital/e-RM.",
        study: `Mengkaji data capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) per poliklinik untuk memetakan jam puncak dan titik hambatan antrean.`,
        action: "Menjadikan pemantauan timestamp waktu tunggu berbasis SIMRS sebagai bahan evaluasi bulanan kinerja Instalasi Rawat Jalan dan Bidang Yanmed.",
      }),
    };
  }

  // 6. INM 6: Penundaan Operasi Elektif (Reverse Indicator)
  if (lower.includes("penundaan operasi") || lower.includes("operasi elektif")) {
    return {
      key: "penundaan_operasi",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan serta STARKES Kemenkes RI Bab Pelayanan Anestesi dan Bedah (PAB)",
      clinicalScope:
        "tingkat kejadian penundaan jadwal tindakan operasi elektif lebih dari 1 jam dari jadwal yang telah ditetapkan (indikator berbanding terbalik dengan ambang batas < 5%)",
      successDriver:
        "ketepatan skrining kelayakan pra-anestesi dan pra-bedah H-1, penjadwalan kamar operasi yang realistis, serta kesiapan sarana dan tim bedah",
      fluctuationCause:
        "perubahan kondisi klinis pasien menjelang tindakan, belum lengkapnya hasil pemeriksaan penunjang atau ketersediaan darah, tumpang tindih dengan kasus operasi emergensi, serta keterlambatan pergantian ruang (turnover time)",
      picPrimary: "Kepala Instalasi Bedah Sentral (IBS)",
      rekomendasi: (ctx, stats) => [
        `Menerapkan verifikasi daftar tilik kesiapan pra-operasi dan asesmen pra-anestesi secara tuntas paling lambat H-1 sebelum tindakan agar seluruh hasil penunjang, izin tindakan, dan kebutuhan darah telah tervalidasi.`,
        `Menyusun penjadwalan operasi elektif secara terukur berdasarkan estimasi durasi realistis setiap jenis tindakan serta menyediakan alokasi slot cadangan bagi kasus operasi emergensi.`,
        `Mengoptimalkan kecepatan turnover time (pembersihan, sterilisasi, dan persiapan instrumen antar tindakan) guna mencegah efek berantai keterlambatan jadwal kamar operasi berikutnya.`,
        `Melakukan audit akar masalah atas setiap kasus penundaan operasi elektif (> 1 jam) agar angka penundaan tetap terkendali di bawah ambang batas standar nasional (${ctx.opTargetText})${stats.worstCell && stats.worstCell.colorStatus !== "green" ? `, khususnya mengevaluasi lonjakan pada bulan ${stats.worstCell.monthName}` : ""}.`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan verifikasi final daftar pasien operasi elektif (kelayakan anestesi, laboratorium, radiologi, dan stok darah) setiap sore H-1 antara IBS dan ruang rawat inap.",
          pic: "Kepala IBS & Kepala Ruang Rawat Inap",
          targetWaktu: "Harian (H-1 pukul 14.00–16.00 WIB)",
        },
        {
          kegiatan: "Melakukan pencatatan kategori penyebab setiap penundaan operasi elektif > 1 jam (faktor pasien, operator/anestesi, sarana/CSSD, atau emergensi) secara terstruktur.",
          pic: "PIC Data IBS",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Mengevaluasi kesiapan instrumen bedah steril bersama unit CSSD serta sinkronisasi jadwal operator dan dokter anestesi pada rapat mingguan IBS.",
          pic: "Kepala IBS, CSSD & SMF Bedah/Anestesi",
          targetWaktu: "Mingguan",
        },
        {
          kegiatan: "Melaporkan tren angka penundaan operasi elektif dan efektivitas intervensi perbaikan pada Rapat Evaluasi Mutu bersama Bidang Yanmed dan Komite Mutu.",
          pic: `Komite Mutu & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Menekan angka kejadian penundaan operasi elektif agar tetap terkendali memenuhi standar nasional (${ctx.opTargetText}) melalui kesiapan pra-operasi H-1 dan penjadwalan efektif.`,
        do: "Penerapan checklist kesiapan pra-bedah H-1, monitoring durasi turnover kamar operasi, dan koordinasi intensif tim bedah-anestesi-rawat inap.",
        study: `Menelaah capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) dan distribusi faktor penyebab pada setiap kasus penundaan yang tercatat.`,
        action: "Membakukan rapat konfirmasi jadwal operasi H-1 serta pemantauan turnover time sebagai bagian dari tata kelola mutu IBS.",
      }),
    };
  }

  // 7. INM 7: Kepatuhan Waktu Visite Dokter
  if (lower.includes("visite") || lower.includes("dpjp")) {
    return {
      key: "visite_dokter",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan serta STARKES Kemenkes RI Bab PAP & AKP",
      clinicalScope:
        "kepatuhan waktu pelaksanaan visite Dokter Penanggung Jawab Pelayanan (DPJP) terhadap pasien rawat inap pada rentang pukul 06.00 hingga 14.00 WIB",
      successDriver:
        "kedisiplinan kehadiran DPJP dalam jam visite standar, kejelasan jadwal kunjungan pagi sebelum pelayanan poliklinik, serta dukungan pencatatan waktu visite yang akurat oleh perawat ruangan",
      fluctuationCause:
        "kepadatan jadwal praktik poliklinik maupun tindakan operasi pada pagi hari, keterbatasan pengaturan jadwal DPJP yang berpraktik lintas fasilitas, serta belum optimalnya dokumentasi jam visite pada CPPT",
      picPrimary: "Komite Medik, Bidang Yanmed & Kepala Ruang Rawat Inap",
      rekomendasi: (ctx, stats) => {
        const focus = getFocusUnitPhrase(stats, "seluruh ruang rawat inap");
        return [
          `Berkoordinasi secara berkala dengan Komite Medik dan SMF untuk menyelaraskan jadwal visite pagi DPJP (pukul 06.00–14.00 WIB) agar tidak berbenturan dengan jadwal poliklinik maupun tindakan operatif.`,
          `Mengoptimalkan peran perawat penanggung jawab asuhan (PPJA) di ${focus} dalam menyiapkan status pasien, hasil penunjang terbaru, serta mengingatkan jadwal visite sebelum pukul 14.00 WIB.`,
          `Memastikan pencatatan jam visite secara akurat dan real-time pada Catatan Perkembangan Pasien Terintegrasi (CPPT) atau e-RM guna menjamin validitas pengukuran numerator dan denominator.`,
          `Menyampaikan umpan balik (feedback) capaian kepatuhan waktu visite per DPJP dan per ruangan melalui Bidang Pelayanan Medik guna memenuhi standar nasional (${ctx.opTargetText}).`,
        ];
      },
      rtl: (ctx, stats, nextEvalWindow) => {
        const focus = getFocusUnitPhrase(stats, "ruang rawat inap");
        return [
          {
            kegiatan: `Melaksanakan rekapitulasi harian kepatuhan jam visite DPJP (≤ 14.00 WIB) dan verifikasi kelengkapan pencatatan jam pada CPPT di ${focus}.`,
            pic: "Kepala Ruang Rawat Inap & PIC Data",
            targetWaktu: nextEvalWindow,
          },
          {
            kegiatan: "Menyampaikan laporan umpan balik capaian kepatuhan waktu visite per SMF/DPJP pada forum rapat Komite Medik dan Bidang Pelayanan Medik.",
            pic: "Ka. Sie Pelayanan Medik & Komite Medik",
            targetWaktu: "Bulanan (minggu pertama)",
          },
          {
            kegiatan: "Menetapkan mekanisme koordinasi dokter pengganti/delegasi terstandar apabila DPJP berhalangan visite sebelum pukul 14.00 WIB sesuai regulasi RS.",
            pic: "Bidang Pelayanan Medik & Komite Medik",
            targetWaktu: "Segera & evaluasi berkala",
          },
          {
            kegiatan: "Mengintegrasikan capaian kepatuhan waktu visite dokter ke dalam evaluasi kinerja klinis berkala dan laporan mutu rumah sakit.",
            pic: `Komite Mutu & ${picProfile}`,
            targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
          },
        ];
      },
      pdsa: (ctx, stats) => ({
        plan: `Meningkatkan kedisiplinan jam visite DPJP (06.00–14.00 WIB) agar memenuhi target nasional (${ctx.opTargetText}) dan menjamin kesinambungan asuhan pasien rawat inap.`,
        do: "Sinkronisasi jadwal visite pagi sebelum poli, pengingat aktif PPJA ruangan, dan verifikasi timestamp visite di CPPT/e-RM.",
        study: `Mengevaluasi tren capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) per SMF dan ruangan untuk mengidentifikasi kendala penjadwalan.`,
        action: "Menjadikan umpan balik capaian visite per DPJP sebagai agenda evaluasi rutin Bidang Pelayanan Medik dan Komite Medik.",
      }),
    };
  }

  // 8. INM 8: Pelaporan Hasil Kritis Laboratorium
  if (lower.includes("hasil kritis") || lower.includes("nilai kritis")) {
    return {
      key: "hasil_kritis_lab",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan, STARKES Kemenkes RI SKP 2 (Komunikasi Efektif), serta Permenkes No. 43 Tahun 2013 tentang Penyelenggaraan Laboratorium Klinik",
      clinicalScope:
        "ketepatan waktu pelaporan hasil pemeriksaan laboratorium kategori nilai kritis kepada DPJP atau perawat penanggung jawab dalam batas waktu ≤ 30 menit sejak hasil tervalidasi",
      successDriver:
        "kecepatan identifikasi nilai kritis pada sistem LIS/validasi analis, penerapan komunikasi efektif metode TBAK (Tulis–Baca–Konfirmasi) dengan read-back, serta kemudahan akses kontak DPJP",
      fluctuationCause:
        "keterlambatan tersambungnya panggilan telepon ke unit/DPJP pada jam sibuk atau shift malam, ketidaklengkapan pencatatan jam validasi dan jam lapor pada buku/sistem pelaporan nilai kritis, serta belum seragamnya eskalasi berjenjang",
      picPrimary: "Kepala Instalasi Laboratorium & Tim SKP 2",
      rekomendasi: (ctx, _stats) => [
        `Menegakkan alur pelaporan nilai kritis laboratorium secara langsung dalam waktu ≤ 30 menit sejak hasil tervalidasi menggunakan metode komunikasi efektif TBAK (Tulis, Baca Ulang, Konfirmasi) sesuai SKP 2.`,
        `Memperbarui daftar nomor kontak eskalasi berjenjang (perawat jaga ruangan, dokter jaga IGD/ruangan, hingga DPJP) di Instalasi Laboratorium agar tidak terjadi hambatan komunikasi terutama pada shift sore dan malam.`,
        `Mengoptimalkan penandaan otomatis (flagging alert) nilai kritis pada Sistem Informasi Laboratorium (LIS) serta kelengkapan pencatatan timestamp jam selesai validasi dan jam diterima unit.`,
        `Melakukan audit kepatuhan 100% atas seluruh insiden nilai kritis setiap bulan guna mempertahankan target mutlak (${ctx.opTargetText}) dan mencegah keterlambatan tata laksana pasien kritis.`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan audit kelengkapan log pelaporan nilai kritis laboratorium (jam hasil keluar, jam lapor, metode TBAK, dan nama penerima laporan) dengan standar ≤ 30 menit.",
          pic: "Kepala Instalasi Laboratorium & PIC Data",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Memperbarui direktori kontak cepat dan SOP eskalasi pelaporan nilai kritis (jika panggilan pertama tidak direspons dalam 5 menit) di ruang validasi laboratorium.",
          pic: "Instalasi Laboratorium & Bidang Penunjang",
          targetWaktu: "Bulanan / setiap perubahan jadwal jaga",
        },
        {
          kegiatan: "Melaksanakan sosialisasi ulang daftar ambang nilai kritis terbaru dan teknik read-back TBAK bagi analis laboratorium, perawat ruangan, dan dokter jaga.",
          pic: "Penanggung Jawab Lab & Sub Komite Keselamatan Pasien",
          targetWaktu: "Triwulanan",
        },
        {
          kegiatan: "Melakukan investigasi langsung atas setiap kasus pelaporan nilai kritis > 30 menit dan melaporkan tindak lanjutnya pada rapat evaluasi Komite Mutu.",
          pic: `Komite Mutu & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Memastikan 100% hasil kritis laboratorium terlapor dalam waktu ≤ 30 menit (${ctx.opTargetText}) melalui sistem alert cepat dan komunikasi efektif TBAK.`,
        do: "Verifikasi real-time log nilai kritis per shift, penerapan eskalasi kontak cepat jika telepon tidak direspons, dan pencatatan read-back pada CPPT.",
        study: `Menelaah capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) serta membedah selisih menit pada kasus dengan waktu lapor mendekati atau melewati 30 menit.`,
        action: "Membakukan SOP eskalasi komunikasi nilai kritis 24 jam dan menjadikan kepatuhan TBAK sebagai audit wajib bulanan Laboratorium dan SKP 2.",
      }),
    };
  }

  // 9. INM 9: Kepatuhan Penggunaan Formularium Nasional (Fornas)
  if (lower.includes("formularium") || lower.includes("fornas")) {
    return {
      key: "fornas",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan, Permenkes No. 72 Tahun 2016 tentang Standar Pelayanan Kefarmasian di RS, serta Keputusan Menteri Kesehatan tentang Formularium Nasional (Fornas)",
      clinicalScope:
        "kepatuhan peresepan obat bagi pasien JKN terhadap daftar obat yang tercantum dalam Formularium Nasional (Fornas) guna menjamin kendali mutu dan kendali biaya",
      successDriver:
        "ketersediaan stok obat Fornas secara berkesinambungan, integrasi daftar obat Fornas pada sistem e-Resep SIMRS, serta sinergi aktif antara DPJP dan apoteker klinis",
      fluctuationCause:
        "kekosongan sementara item obat Fornas tertentu dari distributor/e-Katalog, kebiasaan peresepan obat non-Fornas oleh DPJP tanpa konfirmasi substitusi terapeutik, serta belum termutakhirkannya restriksi Fornas di e-Resep",
      picPrimary: "Kepala Instalasi Farmasi & Komite Farmasi dan Terapi (KFT)",
      rekomendasi: (ctx, _stats) => [
        `Memperkuat koordinasi antara Instalasi Farmasi, Komite Farmasi dan Terapi (KFT), serta Komite Medik dalam sosialisasi daftar obat Formularium Nasional terbaru dan mekanisme substitusi terapeutik.`,
        `Menjamin ketersediaan stok obat-obat esensial Fornas melalui perencanaan kebutuhan berbasis konsumsi riil, pemantauan buffer stock, dan antisipasi dini kekosongan obat di e-Katalog.`,
        `Mengoptimalkan fitur penandaan dan peringatan otomatis (alert Fornas vs Non-Fornas) pada modul peresepan elektronik (e-Resep) SIMRS untuk membantu dokter memilih terapi sesuai standar.`,
        `Melakukan audit bulanan resep non-Fornas per SMF/DPJP dan menyampaikan umpan balik konstruktif guna memastikan kepatuhan melampaui target nasional (${ctx.opTargetText}).`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan audit bulanan peresepan obat JKN (R/ sesuai Fornas vs total R/) dan memetakan item obat non-Fornas yang paling sering diresepkan per SMF.",
          pic: "Kepala Instalasi Farmasi & PIC Data Farmasi",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Melakukan pembaruan master data obat Fornas dan penandaan restriksi klinis pada aplikasi e-Resep SIMRS bersama Tim IT.",
          pic: "Instalasi Farmasi, KFT & Tim IT / SIMRS",
          targetWaktu: "Bulanan / setiap pembaruan KMK Fornas",
        },
        {
          kegiatan: "Menyelenggarakan monitoring stok mingguan untuk item obat Fornas fast-moving guna mencegah kekosongan obat yang memicu peresepan pengganti non-Fornas.",
          pic: "Pengadaan Farmasi & Kepala Gudang Obat",
          targetWaktu: "Mingguan",
        },
        {
          kegiatan: "Membahas hasil kepatuhan Fornas dan usulan revisi Formularium RS pada rapat koordinasi KFT, Komite Medik, dan Komite Mutu.",
          pic: `Ketua KFT, Komite Mutu & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Memastikan kepatuhan penggunaan obat sesuai Formularium Nasional memenuhi standar nasional (${ctx.opTargetText}) untuk mendukung kendali mutu dan kendali biaya pelayanan.`,
        do: "Pemutakhiran katalog e-Resep Fornas, komunikasi substitusi terapeutik oleh apoteker, dan pengamanan buffer stock obat esensial.",
        study: `Menganalisis capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) dan menelaah penyebab utama peresepan obat di luar daftar Fornas.`,
        action: "Menjadikan laporan kepatuhan Fornas per SMF sebagai agenda evaluasi rutin KFT bersama Bidang Pelayanan Medik dan Penunjang.",
      }),
    };
  }

  // 10. INM 10: Kepatuhan terhadap Alur Klinis (Clinical Pathway)
  if (lower.includes("alur klinis") || lower.includes("clinical pathway") || lower.includes("ppk")) {
    return {
      key: "clinical_pathway",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan serta STARKES Kemenkes RI Bab PMKP (Evaluasi Panduan Praktik Klinis dan Alur Klinis)",
      clinicalScope:
        "kepatuhan pelaksanaan tata laksana medis terstandar sesuai Clinical Pathway (CP) pada lima diagnosa prioritas rumah sakit meliputi kesesuaian lama hari rawat (LOS), terapi obat, dan pemeriksaan penunjang",
      successDriver:
        "keseragaman tata laksana klinis oleh DPJP berdasarkan PPK/CP yang disepakati, pemantauan varian harian oleh case manager/PPJA, serta kelengkapan pengisian lembar CP pada rekam medis",
      fluctuationCause:
        "terjadinya variasi terapi atau pemeriksaan penunjang tambahan di luar protokol CP, perpanjangan lama hari rawat (LOS) akibat komorbiditas atau keterlambatan hasil penunjang, serta belum konsistennya pengisian lembar CP",
      picPrimary: "Komite Medik, Komite Mutu & Bidang Yanmed",
      rekomendasi: (ctx, _stats) => [
        `Melaksanakan audit klinis berkala terhadap seluruh komponen Clinical Pathway (lama hari rawat/LOS, pemeriksaan penunjang, dan terapi farmakologi) pada diagnosa prioritas yang ditetapkan rumah sakit.`,
        `Memperkuat peran Case Manager (MPP) dan perawat penanggung jawab asuhan untuk memantau kepatuhan CP secara konkuren selama pasien dirawat guna mendeteksi varian secara dini.`,
        `Menyelenggarakan diskusi audit medis bersama Komite Medik dan SMF terkait guna menelaah varian klinis yang berulang serta memperbarui PPK/CP sesuai bukti ilmiah terkini.`,
        `Memastikan ketersediaan formulir CP terintegrasi pada rekam medis/e-RM serta melaporkan tingkat kepatuhan terhadap standar nasional (${ctx.opTargetText}) secara berkala kepada Direktur.`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melakukan audit rekam medis pasien pulang dengan diagnosa CP prioritas untuk mengevaluasi kesesuaian komponen LOS, penunjang, dan terapi terhadap standar CP.",
          pic: "Sub Komite Mutu Profesi (Komite Medik) & PIC Data",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Mengoptimalkan pendampingan harian oleh Manajer Pelayanan Pasien (MPP) guna memastikan kelengkapan pengisian CP dan konfirmasi dini apabila terdapat varian terapi.",
          pic: "Tim MPP / Case Manager & Kepala Ruangan",
          targetWaktu: "Harian (selama rawat inap)",
        },
        {
          kegiatan: "Menyelenggarakan pertemuan evaluasi varian CP lintas SMF (Medik, Keperawatan, Farmasi, dan Gizi) untuk merumuskan penyelarasan praktik klinis.",
          pic: "Komite Medik & Bidang Pelayanan Medik",
          targetWaktu: "Triwulanan",
        },
        {
          kegiatan: "Mendokumentasikan hasil evaluasi kepatuhan Clinical Pathway serta tindak lanjut perbaikan tata laksana dalam laporan resmi Komite Mutu.",
          pic: `Komite Mutu & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Mewujudkan kepatuhan pelaksanaan Clinical Pathway sesuai standar nasional (${ctx.opTargetText}) guna menekan variasi praktik klinis dan meningkatkan efektivitas asuhan.`,
        do: "Pemantauan konkuren lembar CP oleh MPP/PPJA, sosialisasi protokol CP di SMF, dan audit rekam medis berkala.",
        study: `Mengevaluasi capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) dan mengklasifikasikan komponen varian terbesar (LOS, penunjang, atau terapi).`,
        action: "Menetapkan hasil evaluasi varian CP sebagai dasar pemutakhiran PPK dan standar pelayanan klinis terpadu RS.",
      }),
    };
  }

  // 11. INM 11: Pencegahan Risiko Pasien Jatuh
  if (lower.includes("jatuh")) {
    return {
      key: "risiko_jatuh",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan, Permenkes No. 11 Tahun 2017 tentang Keselamatan Pasien, serta STARKES Kemenkes RI Sasaran Keselamatan Pasien 6 (SKP 6)",
      clinicalScope:
        "kepatuhan tiga rangkaian upaya pencegahan risiko pasien jatuh di ruang rawat inap meliputi asesmen awal risiko jatuh, asesmen ulang berkala/saat perubahan kondisi, serta implementasi intervensi pencegahan",
      successDriver:
        "kelengkapan pengkajian skala Morse/Humpty Dumpty saat pasien masuk dan asesmen ulang terjadwal, pemasangan penanda gelang kuning/segitiga risiko jatuh, serta edukasi aktif keluarga mengenai pengaman tempat tidur",
      fluctuationCause:
        "terlewatnya asesmen ulang saat terjadi perubahan kondisi klinis/pemberian obat sedatif, belum konsistennya dokumentasi edukasi pengaman tempat tidur (side rail), serta keterbatasan pengawasan pada pasien lansia tanpa penunggu",
      picPrimary: "Sub Komite Keselamatan Pasien & Kepala Ruang Rawat Inap",
      rekomendasi: (ctx, stats) => {
        const focus = getFocusUnitPhrase(stats, "seluruh ruang rawat inap");
        return [
          `Memastikan pelaksanaan 3 pilar pencegahan jatuh secara lengkap (asesmen awal risiko jatuh ≤ 24 jam, asesmen ulang berkala/pasca perubahan terapi, dan intervensi lingkungan aman) pada ${focus}.`,
          `Meningkatkan kepatuhan pemasangan penanda fisik risiko jatuh tinggi (gelang kuning dan tanda segitiga di bed pasien) disertai pengecekan posisi pengaman tempat tidur (side rail) dan bel panggil setiap shift.`,
          `Memperkuat edukasi keselamatan jatuh secara terstruktur kepada pasien dan keluarga penunggu serta mendokumentasikannya pada formulir edukasi terintegrasi.`,
          `Melaksanakan audit berkala kepatuhan rekam medis dan observasi lapangan untuk memastikan pencapaian target mutlak (${ctx.opTargetText}) tanpa insiden pasien jatuh.`,
        ];
      },
      rtl: (ctx, stats, nextEvalWindow) => {
        const focus = getFocusUnitPhrase(stats, "ruang rawat inap");
        return [
          {
            kegiatan: `Melaksanakan audit kepatuhan pengisian asesmen awal, asesmen ulang risiko jatuh, dan implementasi intervensi pencegahan pada pasien berisiko tinggi di ${focus}.`,
            pic: "Sub Komite Keselamatan Pasien & Kepala Ruangan",
            targetWaktu: nextEvalWindow,
          },
          {
            kegiatan: "Melakukan inspeksi langsung kelengkapan sarana pencegahan jatuh (pengaman tempat tidur, kunci roda bed, penerangan kamar mandi, pegangan handrail, dan penanda kuning).",
            pic: "Kepala Ruangan & IPSRS",
            targetWaktu: "Mingguan (ronde ruangan)",
          },
          {
            kegiatan: "Memasukkan verifikasi status risiko jatuh dan kelengkapan asesmen ulang sebagai poin wajib saat operan shift (timbang terima keperawatan).",
            pic: "Kepala Instalasi Rawat Inap & PPJA",
            targetWaktu: "Harian (setiap pergantian shift)",
          },
          {
            kegiatan: "Menelaah seluruh temuan ketidakpatuhan maupun insiden jatuh (jika ada) dan melaporkannya pada rapat evaluasi mutu dan keselamatan pasien.",
            pic: `Komite Mutu & ${picProfile}`,
            targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
          },
        ];
      },
      pdsa: (ctx, stats) => ({
        plan: `Memastikan kepatuhan penuh terhadap upaya pencegahan risiko pasien jatuh sesuai standar nasional (${ctx.opTargetText}) dan SKP 6 guna mencegah cedera akibat jatuh.`,
        do: `Audit tiga komponen pencegahan jatuh di ${getFocusUnitPhrase(stats, "ruang rawat inap")}, verifikasi side rail dan penanda kuning saat operan shift, serta edukasi keluarga.`,
        study: `Menganalisis capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) untuk mengetahui komponen mana (asesmen awal, asesmen ulang, atau intervensi) yang paling sering terlewat.`,
        action: "Membakukan checklist pencegahan jatuh dalam ronde keperawatan harian dan evaluasi berkala Sub Komite Keselamatan Pasien.",
      }),
    };
  }

  // 12. INM 12: Kecepatan Waktu Tanggap Komplain
  if (lower.includes("komplain") || lower.includes("pengaduan") || lower.includes("keluhan")) {
    return {
      key: "komplain",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan serta STARKES Kemenkes RI Bab Hak Pasien dan Keterlibatan Keluarga (HPK)",
      clinicalScope:
        "kecepatan waktu tanggap penanganan komplain/pengaduan pasien dan keluarga sesuai kategori grading risiko (Merah ≤ 1×24 jam, Kuning ≤ 3 hari kerja, dan Hijau ≤ 7 hari kerja)",
      successDriver:
        "kejelasan alur penerimaan dan eskalasi pengaduan terpusat melalui Humas/PKRS, kecepatan klarifikasi unit terkait, serta komunikasi empatik dan solutif kepada pelapor",
      fluctuationCause:
        "keterlambatan konfirmasi kronologi dari unit terkait, belum terintegrasinya pencatatan pengaduan yang masuk melalui kanal media sosial/WhatsApp/kotak saran, serta tertundanya dokumentasi bukti penyelesaian",
      picPrimary: "Unit Humas / PKRS & Bidang Pelayanan",
      rekomendasi: (ctx, _stats) => [
        `Mengintegrasikan seluruh kanal penerimaan pengaduan (loket langsung, WhatsApp pengaduan, kotak saran, dan media sosial resmi) ke dalam satu register pemantauan ber-grading (Merah, Kuning, Hijau).`,
        `Menetapkan batas waktu eskalasi klarifikasi kepada kepala unit terkait agar setiap keluhan dapat direspons sesuai SLA nasional dan memenuhi target standar (${ctx.opTargetText}).`,
        `Memperkuat kemampuan komunikasi terapeutik, service excellence, dan de-eskalasi konflik bagi petugas frontliner (pendaftaran, IGD, poliklinik, kasir, dan satpam).`,
        `Melakukan pemetaan tema keluhan berulang setiap bulan sebagai masukan perbaikan sistem layanan serta mendokumentasikan bukti umpan balik kepada pelapor hingga tuntas.`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melakukan pemantauan harian register komplain terpadu beserta status batas waktu tanggap (Merah 1×24 jam, Kuning 3 hari, Hijau 7 hari) dan bukti penutupan kasus.",
          pic: "Unit Humas / PKRS",
          targetWaktu: "Harian & rekap bulanan",
        },
        {
          kegiatan: "Mengadakan rapat klarifikasi cepat bersama kepala unit terkait setiap kali terdapat komplain berisiko Merah/Kuning atau tema keluhan yang berulang.",
          pic: "Humas / PKRS & Kepala Unit Terkait",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Menyelenggarakan penyegaran (refresh) komunikasi efektif dan service excellence bagi petugas frontliner untuk mencegah eskalasi keluhan di titik kontak pertama.",
          pic: "PKRS, Diklat & Bagian Umum",
          targetWaktu: "Triwulanan",
        },
        {
          kegiatan: "Menyajikan analisis tren pengaduan, kecepatan respons, dan tindak lanjut perbaikan sistem layanan pada Rapat Koordinasi Mutu dan Manajemen RS.",
          pic: `Komite Mutu & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Memastikan kecepatan waktu tanggap komplain memenuhi standar nasional (${ctx.opTargetText}) dengan penyelesaian yang empatik, terdokumentasi, dan mencegah keluhan berulang.`,
        do: "Pencatatan terpusat lintas kanal pengaduan, aktivasi pengingat SLA berdasarkan grading warna, dan klarifikasi cepat bersama kepala unit.",
        study: `Mengevaluasi capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) serta mengklasifikasikan kategori keluhan terbanyak dan penyebab keterlambatan respons.`,
        action: "Menjadikan analisis keluhan pasien sebagai bahan perbaikan SOP pelayanan dan evaluasi rutin manajemen rumah sakit.",
      }),
    };
  }

  // 13. INM 13: Kepuasan Pasien (IKM)
  if (lower.includes("kepuasan") || lower.includes("ikm")) {
    return {
      key: "kepuasan_pasien",
      standardRef:
        "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan serta Permenpan RB No. 14 Tahun 2017 tentang Pedoman Penyusunan Survei Kepuasan Masyarakat (SKM)",
      clinicalScope:
        "tingkat kepuasan pasien/masyarakat terhadap 9 unsur pelayanan publik rumah sakit (persyaratan, prosedur, waktu penyelesaian, biaya/tarif, produk layanan, kompetensi, perilaku pelaksana, penanganan pengaduan, serta sarana dan prasarana)",
      successDriver:
        "keramahan dan kompetensi petugas pemberi layanan, kejelasan informasi alur pelayanan, serta kenyamanan fasilitas ruang tunggu dan perawatan",
      fluctuationCause:
        "persepsi lamanya waktu tunggu poliklinik/farmasi, keterbatasan kapasitas kenyamanan ruang tunggu pada jam sibuk, serta variasi keramahan komunikasi petugas di beberapa titik layanan",
      picPrimary: "Unit Humas / PKRS & Komite Mutu",
      rekomendasi: (ctx, _stats) => [
        `Melaksanakan survei kepuasan pasien secara proporsional dan representatif mencakup seluruh unit layanan (Rawat Jalan, Rawat Inap, IGD, Farmasi, Laboratorium, dan Radiologi) sesuai 9 unsur Permenpan RB No. 14 Tahun 2017.`,
        `Memprioritaskan perbaikan pada 2–3 unsur penilaian dengan skor terendah (umumnya waktu tunggu layanan, kenyamanan sarana prasarana, dan kejelasan informasi antrean).`,
        `Memperluas kemudahan pengisian survei melalui kode QR digital di area keluar layanan yang didampingi petugas agar tingkat partisipasi responden mencukupi besaran sampel.`,
        `Mempublikasikan hasil Indeks Kepuasan Masyarakat (IKM) beserta progres perbaikan layanan secara terbuka guna mempertahankan capaian di atas standar nasional (${ctx.opTargetText}).`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan pengumpulan dan validasi kuesioner Survei Kepuasan Masyarakat (SKM) lintas unit pelayanan hingga memenuhi kecukupan sampel tabel Krejcie-Morgan.",
          pic: "Unit Humas / PKRS & PIC Unit",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Melakukan analisis skor per unsur pelayanan (U1–U9) untuk menyusun rencana perbaikan terarah pada unsur dengan nilai terendah.",
          pic: "Tim SKM / PKRS & Komite Mutu",
          targetWaktu: "Triwulanan / Semesteran",
        },
        {
          kegiatan: "Melaksanakan perbaikan fisik kenyamanan fasilitas umum (kebersihan toilet, pendingin ruang tunggu, penunjuk arah, dan informasi antrean) secara terjadwal.",
          pic: "Bagian Umum, IPSRS & Kesling",
          targetWaktu: "Berkala bulanan",
        },
        {
          kegiatan: "Mempublikasikan hasil capaian IKM dan laporan tindak lanjut perbaikan layanan kepada publik serta manajemen UOBK RSUD Al-Mulk.",
          pic: `Humas / PKRS & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Meningkatkan dan mempertahankan indeks kepuasan pasien di atas standar nasional (${ctx.opTargetText}) pada seluruh 9 unsur pelayanan publik RS.`,
        do: "Pelaksanaan survei SKM digital/manual representatif lintas unit, pembinaan budaya layanan prima, dan pembenahan fasilitas ruang tunggu.",
        study: `Menganalisis capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) dan memetakan unsur layanan dengan skor terendah sebagai prioritas intervensi.`,
        action: "Menetapkan hasil survei IKM sebagai dasar penyusunan program peningkatan mutu layanan dan rencana kerja tahunan rumah sakit.",
      }),
    };
  }

  // 14. Sanitasi / Air Bersih / Air Minum / Limbah / Kesling
  if (
    lower.includes("air bersih") ||
    lower.includes("air minum") ||
    lower.includes("sanitasi") ||
    lower.includes("limbah") ||
    lower.includes("coliform") ||
    lower.includes("ipal") ||
    lower.includes("kesling") ||
    lower.includes("lingkungan")
  ) {
    return {
      key: "sanitasi_kesling",
      standardRef:
        "Permenkes RI No. 2 Tahun 2023 tentang Peraturan Pelaksanaan PP No. 66 Tahun 2014 tentang Kesehatan Lingkungan serta STARKES Kemenkes RI Bab Manajemen Fasilitas dan Keselamatan (MFK)",
      clinicalScope:
        "kualitas kesehatan lingkungan rumah sakit mencakup parameter mikrobiologi, fisik, dan kimia air bersih/air minum maupun pengendalian sanitasi dan pengolahan limbah",
      successDriver:
        "berfungsinya sistem filtrasi membran, sterilisasi ultraviolet, penjagaan residu klor aktif bebas secara konsisten, serta jadwal pemeliharaan sarana sanitasi yang disiplin",
      fluctuationCause:
        "pengaruh faktor lingkungan musiman (curah hujan/tingginya muka air tanah di sekitar sumber), kejenuhan media filter atau lampu UV, serta fluktuasi kadar residu klor pada jaringan distribusi terjauh",
      picPrimary: "Unit Kesehatan Lingkungan (Sanitasi) & IPSRS",
      rekomendasi: (ctx, _stats) => [
        `Melakukan pemantauan dan penjagaan residu klor aktif bebas secara ketat (0,2–0,5 mg/L) pada tandon penampungan utama (ground water tank) dan titik saluran distribusi terjauh.`,
        `Melakukan penggantian berkala media filtrasi/cartridge filter serta pemeriksaan intensitas radiasi lampu UV sterilisasi pada sistem pengolahan air minimal setiap 3 bulan sekali.`,
        `Melaksanakan pengurasan, pencucian, dan desinfeksi tandon/toren penampungan air maupun inspeksi sanitasi sarana pengolahan limbah secara periodik guna mencegah terbentuknya lapisan biofilm dan kontaminasi silang.`,
        `Melanjutkan kerja sama pemantauan dan pengujian laboratorium lingkungan eksternal terakreditasi KAN secara konsisten guna menjamin pemenuhan baku mutu (${ctx.opTargetText}).`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melakukan inspeksi sanitasi lingkungan di sekitar sumber air/fasilitas pengolahan (radius 15 meter bebas genangan dan resapan limbah domestik) serta pemeriksaan harian kualitas fisik-kimia.",
          pic: "Unit Kesehatan Lingkungan (Sanitarian)",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Melaksanakan pengurasan menyeluruh, pencucian, dan desinfeksi klorinasi pada tandon penampungan air bersih serta pemeliharaan preventif unit pengolahan/IPAL.",
          pic: "Unit Kesling & IPSRS",
          targetWaktu: "Awal semester / berkala terjadwal",
        },
        {
          kegiatan: "Mengagendakan uji petik mandiri (resampling) pada titik kran terjauh 24 jam pasca klorinasi apabila teridentifikasi parameter mikrobiologi atau kimia mendekati/melewati baku mutu.",
          pic: "Sanitarian & Laboratorium Rujukan KAN",
          targetWaktu: "Segera pasca temuan & bulanan",
        },
        {
          kegiatan: "Mendokumentasikan kartu kontrol pemeliharaan unit filter/sanitasi dan melampirkan sertifikat hasil uji laboratorium pada laporan pemantauan kesehatan lingkungan triwulanan.",
          pic: `Unit Kesling, Komite MFK & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Menjaga pemenuhan baku mutu kesehatan lingkungan dan sanitasi rumah sakit sesuai Permenkes No. 2 Tahun 2023 dengan capaian memenuhi standar (${ctx.opTargetText}).`,
        do: "Pemeriksaan residu klor harian, pemeliharaan rutin media filter dan lampu UV, pengurasan tandon berkala, serta uji laboratorium terakreditasi KAN.",
        study: `Mengevaluasi hasil pengujian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) lintas titik sampel untuk mendeteksi anomali fisik, kimia, maupun mikrobiologi sejak dini.`,
        action: "Membakukan jadwal pemeliharaan preventif sarana air bersih/sanitasi serta mekanisme resampling cepat dalam standar keselamatan fasilitas (MFK).",
      }),
    };
  }

  // 15. Farmasi / High Alert / Waktu Tunggu Obat / Kekosongan Obat
  if (
    lower.includes("obat") ||
    lower.includes("farmasi") ||
    lower.includes("high alert") ||
    lower.includes("lasa") ||
    lower.includes("racikan") ||
    lower.includes("resep")
  ) {
    return {
      key: "farmasi_pkpo",
      standardRef:
        "Permenkes RI No. 72 Tahun 2016 tentang Standar Pelayanan Kefarmasian di Rumah Sakit serta STARKES Kemenkes RI Bab PKPO & SKP 3 (Keamanan Obat yang Perlu Diwaspadai)",
      clinicalScope:
        "mutu dan keselamatan pelayanan kefarmasian meliputi ketepatan pengelolaan, pelabelan, verifikasi ganda (double check), ketersediaan stok, maupun ketepatan waktu tunggu pelayanan resep",
      successDriver:
        "kedisiplinan pelaksanaan telaah resep dan verifikasi ganda oleh apoteker/TTK, penataan penyimpanan obat berstandar FIFO/FEFO dan pelabelan High Alert/LASA yang jelas, serta alur dispensing yang tertata",
      fluctuationCause:
        "lonjakan volume resep serentak pada jam puncak poliklinik, kendala pasokan distributor pada item obat tertentu, serta potensi ketergesa-gesaan saat verifikasi obat bila beban kerja meningkat",
      picPrimary: "Kepala Instalasi Farmasi",
      rekomendasi: (ctx, stats) => {
        const focus = getFocusUnitPhrase(stats, "depo farmasi rawat jalan, rawat inap, dan IGD");
        return [
          `Memperkuat penerapan telaah resep, verifikasi 7 benar, dan double check independen pada pengelolaan obat High Alert/LASA maupun dispensing resep di ${focus}.`,
          `Mengoptimalkan manajemen perencanaan dan pengamanan buffer stock berbasis analisis konsumsi (ABC-VEN) guna mencegah kekosongan obat esensial serta keterlambatan pelayanan pasien.`,
          `Menata ulang alur kerja dispensing (pemisahan loket resep racikan dan non-racikan serta pemanfaatan e-Resep) untuk mempercepat waktu pelayanan tanpa mengurangi ketelitian.`,
          `Melaksanakan audit mutu kefarmasian dan supervisi penyimpanan obat di ruang perawatan setiap bulan guna memastikan pemenuhan standar (${ctx.opTargetText}).`,
        ];
      },
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan audit kepatuhan SOP kefarmasian (double check High Alert, pelabelan LASA, atau pemantauan timestamp waktu tunggu resep racikan/non-racikan).",
          pic: "Kepala Instalasi Farmasi & Apoteker Penanggung Jawab",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Melakukan pengecekan stok opname cepat (cycle count) dan pemantauan kartu stok/SIMRS terhadap obat kritis guna mencegah kekosongan stok.",
          pic: "Gudang Farmasi & Pengadaan",
          targetWaktu: "Mingguan",
        },
        {
          kegiatan: "Melaksanakan supervisi penyimpanan obat emergensi dan obat High Alert pada troli emergensi di ruang rawat inap, IGD, dan IBS.",
          pic: "Tim Farmasi Klinis & Kepala Ruangan",
          targetWaktu: "Bulanan",
        },
        {
          kegiatan: "Menyajikan laporan evaluasi mutu pelayanan kefarmasian dan tindak lanjut perbaikan pada rapat koordinasi KFT dan Komite Mutu.",
          pic: `Kepala Instalasi Farmasi & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Meningkatkan mutu dan keselamatan pelayanan kefarmasian agar memenuhi target standar (${ctx.opTargetText}) sesuai Permenkes No. 72 Tahun 2016 dan Bab PKPO.`,
        do: "Penerapan telaah resep konsisten, verifikasi ganda obat berisiko tinggi, penataan alur dispensing, dan pengendalian stok terukur.",
        study: `Menganalisis capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) guna mengidentifikasi bottleneck pelayanan resep atau potensi risiko medication error.`,
        action: "Menjadikan supervisi kefarmasian bulanan dan audit kepatuhan SOP sebagai standar kontrol mutu berkelanjutan Instalasi Farmasi.",
      }),
    };
  }

  // 16. Komunikasi Efektif SBAR / TBAK / Verifikasi Telepon
  if (lower.includes("sbar") || lower.includes("tbak") || lower.includes("telepon") || lower.includes("komunikasi efektif")) {
    return {
      key: "komunikasi_efektif",
      standardRef:
        "Permenkes RI No. 11 Tahun 2017 tentang Keselamatan Pasien serta STARKES Kemenkes RI Sasaran Keselamatan Pasien 2 (SKP 2: Peningkatan Komunikasi yang Efektif)",
      clinicalScope:
        "kepatuhan penerapan komunikasi efektif metode SBAR saat serah terima/pelaporan kondisi pasien serta metode TBAK dan verifikasi tanda tangan DPJP dalam 1×24 jam pada instruksi verbal/telepon",
      successDriver:
        "kedisiplinan dokumentasi SBAR/TBAK pada CPPT, pengingat aktif perawat ruangan terhadap instruksi telepon yang belum terverifikasi, serta kepatuhan stempel/autentikasi DPJP ≤ 24 jam",
      fluctuationCause:
        "terlewatnya verifikasi tanda tangan DPJP pada instruksi telepon shift malam/akhir pekan, belum seragamnya kelengkapan komponen SBAR pada CPPT, serta tingginya dinamika mutasi pasien",
      picPrimary: "Sub Komite Keselamatan Pasien & Kepala Ruang Rawat Inap",
      rekomendasi: (ctx, stats) => {
        const focus = getFocusUnitPhrase(stats, "ruang rawat inap dan IGD");
        return [
          `Menegakkan kewajiban pencatatan komunikasi efektif berformat SBAR/TBAK secara lengkap disertai stempel read-back pada setiap instruksi verbal atau via telepon di ${focus}.`,
          `Mengoptimalkan mekanisme pengingat (flagging pada e-RM atau penanda status) agar seluruh instruksi telepon telah diverifikasi dan ditandatangani DPJP dalam batas waktu maksimal 1×24 jam.`,
          `Melaksanakan audit rekam medis acak terhadap kelengkapan CPPT SBAR/TBAK setiap bulan serta memberikan umpan balik langsung kepada DPJP dan PPJA terkait.`,
          `Menyelenggarakan penyegaran pelatihan komunikasi efektif antar-PPA guna menjamin pencapaian target keselamatan pasien (${ctx.opTargetText}).`,
        ];
      },
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan audit kelengkapan dokumentasi SBAR, read-back TBAK, dan ketepatan autentikasi DPJP ≤ 1×24 jam pada berkas rekam medis/e-RM.",
          pic: "Tim Keselamatan Pasien & PIC Data Unit",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Memasukkan pengecekan daftar instruksi telepon yang menunggu verifikasi DPJP ke dalam daftar tilik harian operan shift perawat.",
          pic: "Kepala Ruang Rawat Inap & PPJA",
          targetWaktu: "Harian (setiap shift)",
        },
        {
          kegiatan: "Berkoordinasi dengan Komite Medik terkait ketepatan autentikasi instruksi verbal DPJP pada saat visite atau melalui autentikasi digital e-RM.",
          pic: "Bidang Yanmed & Komite Medik",
          targetWaktu: "Bulanan",
        },
        {
          kegiatan: "Melaporkan capaian kepatuhan SKP 2 beserta tindak lanjut perbaikan pada rapat evaluasi berkala Komite Mutu.",
          pic: `Komite Mutu & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Mewujudkan kepatuhan komunikasi efektif SBAR/TBAK dan verifikasi DPJP ≤ 24 jam mencapai standar (${ctx.opTargetText}) sesuai SKP 2.`,
        do: "Penandaan instruksi telepon belum terverifikasi setiap shift, audit CPPT berkala, dan umpan balik aktif ke DPJP/PPJA.",
        study: `Menelaah capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) guna memetakan unit dan waktu shift dengan ketidaklengkapan verifikasi terbanyak.`,
        action: "Menetapkan pengecekan verifikasi TBAK sebagai prosedur tetap operan shift dan evaluasi keselamatan pasien bulanan.",
      }),
    };
  }

  // 17. Keselamatan Bedah / Surgical Safety Checklist / IBS
  if (lower.includes("bedah") || lower.includes("surgical") || lower.includes("ssc") || lower.includes("site marking") || lower.includes("sign in") || lower.includes("time out")) {
    return {
      key: "keselamatan_bedah",
      standardRef:
        "Permenkes RI No. 11 Tahun 2017 tentang Keselamatan Pasien, WHO Surgical Safety Checklist, serta STARKES Kemenkes RI SKP 4 & Bab PAB",
      clinicalScope:
        "kepatuhan pelaksanaan verifikasi keselamatan pembedahan (penandaan lokasi operasi/site marking serta pengisian lengkap Surgical Safety Checklist tahap Sign In, Time Out, dan Sign Out)",
      successDriver:
        "kedisiplinan tim bedah, anestesi, dan perawat sirkuler membacakan checklist secara verbal sebelum induksi, sebelum insisi, dan sebelum pasien meninggalkan kamar operasi",
      fluctuationCause:
        "keterbatasan waktu pada kasus bedah emergensi yang menyebabkan pengisian administratif tertunda, atau belum lengkapnya tanda tangan seluruh unsur tim bedah pada formulir SSC",
      picPrimary: "Kepala Instalasi Bedah Sentral (IBS) & Tim SKP 4",
      rekomendasi: (ctx, _stats) => [
        `Menegakkan kebijakan "no time-out, no incision" di seluruh kamar operasi dengan pembacaan verbal aktif tahap Sign In, Time Out, dan Sign Out yang melibatkan dokter bedah, dokter anestesi, dan perawat sirkuler.`,
        `Memastikan penandaan lokasi operasi (site marking) dilakukan oleh operator sebelum pasien dipindahkan ke kamar operasi dengan melibatkan pasien/keluarga untuk kasus yang relevan.`,
        `Melaksanakan audit kelengkapan formulir Surgical Safety Checklist dan keabsahan tanda tangan seluruh tim pada 100% tindakan operasi setiap bulan.`,
        `Melakukan evaluasi kepatuhan keselamatan bedah secara berkala bersama SMF Bedah dan Anestesi guna mempertahankan standar mutlak (${ctx.opTargetText}).`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan audit observasi langsung pelaksanaan Sign In, Time Out, Sign Out serta verifikasi kelengkapan berkas Surgical Safety Checklist di IBS.",
          pic: "Kepala IBS & Tim Keselamatan Pasien (SKP 4)",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Memastikan verifikasi penandaan lokasi operasi (site marking) dilakukan pada tahap serah terima pasien di ruang penerimaan (holding bay) IBS.",
          pic: "Perawat Sirkuler IBS & Ruang Rawat Inap",
          targetWaktu: "Setiap tindakan operasi",
        },
        {
          kegiatan: "Menyampaikan umpan balik kelengkapan pengisian dan autentikasi SSC pada rapat berkala SMF Bedah dan SMF Anestesi.",
          pic: "Kepala IBS & Ka. Sie Pelayanan Medik",
          targetWaktu: "Bulanan",
        },
        {
          kegiatan: "Mendokumentasikan rekapitulasi kepatuhan keselamatan bedah dalam laporan mutu dan keselamatan pasien rumah sakit.",
          pic: `Komite Mutu & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Memastikan kepatuhan 100% pelaksanaan keselamatan bedah sesuai SKP 4 dan target (${ctx.opTargetText}) untuk mencegah kejadian salah lokasi, salah prosedur, maupun salah pasien.`,
        do: "Pembacaan verbal wajib WHO Surgical Safety Checklist di setiap tindakan dan verifikasi site marking di ruang penerimaan IBS.",
        study: `Mengevaluasi capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) dan mengidentifikasi tahapan checklist yang belum terisi sempurna.`,
        action: "Menjadikan kelengkapan SSC dan site marking sebagai syarat mutlak sebelum induksi dan insisi di seluruh kamar operasi.",
      }),
    };
  }

  // 18. Rekam Medis / e-RM / Resume Pulang
  if (lower.includes("rekam medis") || lower.includes("resume") || lower.includes("rm") || lower.includes("e-rm") || lower.includes("pengembalian")) {
    return {
      key: "rekam_medis",
      standardRef:
        "Permenkes RI No. 24 Tahun 2022 tentang Rekam Medis serta STARKES Kemenkes RI Bab Manajemen Rekam Medis dan Informasi Kesehatan (MRMIK)",
      clinicalScope:
        "kelengkapan pengisian, ketepatan waktu pengembalian, serta autentikasi dokumen rekam medis / ringkasan pulang pasien dalam batas waktu ≤ 24 jam pasca pelayanan",
      successDriver:
        "kedisiplinan DPJP dan PPA dalam melengkapi catatan medis sebelum pasien pulang, optimalisasi fitur mandatory field pada e-RM, serta ketertiban monitoring pengembalian berkas oleh Unit Rekam Medis",
      fluctuationCause:
        "belum lengkapnya autentikasi tanda tangan DPJP atau resume medis pada pasien pulang di luar jam kerja/akhir pekan, serta keterlambatan pengembalian berkas fisik dari ruang perawatan",
      picPrimary: "Kepala Unit Rekam Medis & Tim Review RM",
      rekomendasi: (ctx, stats) => {
        const focus = getFocusUnitPhrase(stats, "seluruh ruang rawat inap dan rawat jalan");
        return [
          `Melaksanakan review tertutup (closed review) dan review terbuka (open review) kelengkapan pengisian rekam medis serta ringkasan pulang secara rutin pada ${focus}.`,
          `Mengaktifkan validasi isian wajib (mandatory fields) dan notifikasi pengingat autentikasi DPJP pada aplikasi Rekam Medis Elektronik (e-RM) sebelum status pasien dinyatakan pulang.`,
          `Menetapkan koordinasi pengembalian rekam medis 1×24 jam setelah pasien pulang beserta mekanisme pengembalian cepat apabila ditemukan komponen yang belum lengkap (KLPCM).`,
          `Menyampaikan laporan angka ketidaklengkapan pengisian catatan medis per DPJP dan per ruangan melalui Bidang Pelayanan Medik guna mencapai standar (${ctx.opTargetText}).`,
        ];
      },
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan audit bulanan kelengkapan pengisian resume medis, asesmen awal, CPPT, dan ketepatan waktu pengembalian rekam medis ≤ 24 jam.",
          pic: "Kepala Unit Rekam Medis & Tim MRMIK",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Melakukan verifikasi kelengkapan resume pulang dan tanda tangan DPJP oleh perawat ruangan/admin sebelum berkas/e-RM ditutup saat pemulangan pasien.",
          pic: "Kepala Ruang Rawat Inap & Admin Ruangan",
          targetWaktu: "Harian (setiap pasien pulang)",
        },
        {
          kegiatan: "Mengoptimalkan fitur pengingat otomatis kelengkapan isian wajib pada e-RM bersama Tim IT/SIMRS.",
          pic: "Unit Rekam Medis & Tim IT / SIMRS",
          targetWaktu: "Bulanan (evaluasi sistem)",
        },
        {
          kegiatan: "Menyajikan rekapitulasi kepatuhan kelengkapan rekam medis per SMF dan rencana perbaikannya pada rapat Komite Medik dan Komite Mutu.",
          pic: `Komite Mutu & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Meningkatkan kelengkapan dan ketepatan waktu dokumen rekam medis/resume pulang hingga mencapai target (${ctx.opTargetText}) sesuai Permenkes No. 24 Tahun 2022 dan Bab MRMIK.`,
        do: "Penerapan verifikasi kelengkapan sebelum pemulangan pasien, optimalisasi mandatory field e-RM, dan umpan balik KLPCM berkala.",
        study: `Menganalisis capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) guna memetakan komponen rekam medis yang paling sering tidak lengkap.`,
        action: "Menjadikan kelengkapan rekam medis sebagai kriteria audit rutin MRMIK dan evaluasi kinerja klinis DPJP/ruangan.",
      }),
    };
  }

  // 19. Radiologi / Diagnostik
  if (lower.includes("radiologi") || lower.includes("foto thorax") || lower.includes("rontgen") || lower.includes("ct scan") || lower.includes("usg")) {
    return {
      key: "radiologi",
      standardRef:
        "Permenkes RI No. 24 Tahun 2020 tentang Pelayanan Radiologi Klinik, Kepmenkes RI No. 129/Menkes/SK/II/2008 tentang SPM RS, serta STARKES Kemenkes RI Bab Pelayanan Penunjang (PP)",
      clinicalScope:
        "mutu dan ketepatan waktu pelayanan radiologi diagnostik mencakup ketepatan waktu tunggu hasil ekspertise, keselamatan radiasi, serta pengendalian pengulangan foto (reject analysis)",
      successDriver:
        "kesiagaan radiografer dan dokter spesialis radiologi dalam pembacaan ekspertise, kalibrasi berkala peralatan radiodiagnostik, serta pemanfaatan sistem PACS/RIS yang optimal",
      fluctuationCause:
        "antrean pembacaan hasil pada jam sibuk poliklinik/IGD, kendala teknis perangkat atau kalibrasi modalitas, maupun faktor posisi pasien yang memicu pengulangan pemeriksaan",
      picPrimary: "Kepala Instalasi Radiologi",
      rekomendasi: (ctx, _stats) => [
        `Memantau secara ketat waktu tunggu hasil ekspertise radiologi (foto polos ≤ 3 jam dan kasus cito/emergensi diprioritaskan) melalui pencatatan timestamp pada RIS/PACS.`,
        `Melaksanakan program kendali mutu peralatan (uji kesesuaian, kalibrasi berkala, dan reject/repeat film analysis) untuk menjaga akurasi citra diagnostik dan proteksi radiasi.`,
        `Memastikan ketersediaan dokter spesialis radiologi (termasuk mekanisme teleradiologi/jadwal baca terstruktur) agar tidak terjadi penumpukan ekspertise pada akhir shift.`,
        `Melakukan evaluasi capaian mutu pelayanan radiologi setiap bulan terhadap standar (${ctx.opTargetText}) dan melaporkannya kepada Bidang Penunjang serta Komite Mutu.`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan monitoring harian waktu tunggu pelayanan/ekspertise radiologi serta analisis penyebab apabila terjadi keterlambatan atau pengulangan eksposur.",
          pic: "Kepala Instalasi Radiologi & PIC Data",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Melaksanakan pemeliharaan preventif, kalibrasi peralatan radiodiagnostik, dan pemeriksaan kelengkapan proteksi radiasi (apron Pb, TLD badge).",
          pic: "Petugas Proteksi Radiasi (PPR) & IPSRS",
          targetWaktu: "Berkala bulanan / sesuai jadwal kalibrasi",
        },
        {
          kegiatan: "Mengoptimalkan prioritas jalur cepat pembacaan hasil cito dari IGD dan ruang intensif melalui koordinasi langsung radiografer dengan dokter spesialis radiologi.",
          pic: "Dokter Spesialis Radiologi & Radiografer",
          targetWaktu: "Harian",
        },
        {
          kegiatan: "Mendokumentasikan laporan kendali mutu radiologi dan tindak lanjutnya pada rapat evaluasi bulanan Bidang Penunjang dan Komite Mutu.",
          pic: `Kepala Instalasi Radiologi & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Memastikan mutu dan ketepatan waktu pelayanan radiologi memenuhi standar (${ctx.opTargetText}) sesuai Permenkes No. 24 Tahun 2020 dan SPM RS.`,
        do: "Pemantauan timestamp ekspertise harian, prioritas layanan cito, dan kendali mutu peralatan/proteksi radiasi terjadwal.",
        study: `Mengevaluasi capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) dan menelaah faktor penghambat layanan atau penyebab pengulangan foto.`,
        action: "Menetapkan audit waktu tunggu ekspertise dan reject analysis sebagai prosedur kendali mutu wajib Instalasi Radiologi.",
      }),
    };
  }

  // 20. IGD / Triage / Emergency Response Time
  if (lower.includes("igd") || lower.includes("gawat darurat") || lower.includes("triase") || lower.includes("triage") || lower.includes("response time")) {
    return {
      key: "igd_emergency",
      standardRef:
        "Permenkes RI No. 47 Tahun 2018 tentang Pelayanan Kegawatdaruratan, Kepmenkes RI No. 129/Menkes/SK/II/2008 tentang SPM RS, serta STARKES Kemenkes RI Bab AKP",
      clinicalScope:
        "kecepatan waktu tanggap pelayanan kegawatdaruratan dan ketepatan skrining triase di Instalasi Gawat Darurat (standar response time ≤ 5 menit sejak pasien tiba)",
      successDriver:
        "kesiagaan dokter dan perawat jaga triase 24 jam, kecukupan peralatan resusitasi siap pakai di zona merah, serta kelancaran alur transfer pasien menuju ruang rawat inap/intensif",
      fluctuationCause:
        "lonjakan kedatangan pasien secara bersamaan (crowding IGD), lamanya waktu boarding pasien menunggu ketersediaan tempat tidur rawat inap, serta belum optimalnya pencatatan jam tiba dan jam dilayani",
      picPrimary: "Kepala Instalasi Gawat Darurat (IGD)",
      rekomendasi: (ctx, _stats) => [
        `Menjaga kesiagaan petugas triase terlatih (ATS/ESI) 24 jam penuh di pintu masuk IGD agar seluruh pasien mendapatkan penilaian awal dan penanganan kegawatdaruratan dalam waktu ≤ 5 menit.`,
        `Mengoptimalkan alur koordinasi ketersediaan tempat tidur (bed management) antara IGD dan ruang rawat inap guna menekan kepadatan (boarding time) pasien di IGD.`,
        `Memastikan kesiapan peralatan resusitasi, troli emergensi tersegel, dan obat life-saving melalui pengecekan rutin setiap pergantian shift.`,
        `Melakukan audit berkala timestamp pelayanan IGD serta mengevaluasi pemenuhan standar (${ctx.opTargetText}) dalam rapat koordinasi Bidang Pelayanan Medik dan Komite Mutu.`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan pemantauan harian response time IGD (≤ 5 menit) dan akurasi kategori triase berdasarkan timestamp SIMRS/rekam medis IGD.",
          pic: "Kepala IGD & PIC Data IGD",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Melakukan pengecekan kesiapan zona resusitasi, monitor vital sign, oksigen sentral, dan kelengkapan troli emergensi pada setiap operan shift.",
          pic: "Penanggung Jawab Shift IGD",
          targetWaktu: "Harian (setiap shift)",
        },
        {
          kegiatan: "Mengoptimalkan koordinasi cepat informasi ketersediaan tempat tidur rawat inap antara Admisi, Kepala Ruang Rawat Inap, dan IGD untuk mencegah penumpukan pasien.",
          pic: "Kepala IGD, Admisi & Kepala Instalasi Rawat Inap",
          targetWaktu: "Harian & evaluasi mingguan",
        },
        {
          kegiatan: "Menyajikan laporan kinerja mutu IGD beserta evaluasi kasus yang melampaui waktu tanggap standar pada rapat Komite Mutu.",
          pic: `Komite Mutu & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Menjamin pelayanan kegawatdaruratan di IGD berlangsung cepat, akurat, dan memenuhi standar (${ctx.opTargetText}) sesuai Permenkes No. 47 Tahun 2018.`,
        do: "Aktivasi petugas triase siaga 24 jam, pemantauan timestamp respon time, dan percepatan koordinasi transfer ke ruang rawat inap.",
        study: `Menganalisis capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) dan mengidentifikasi jam puncak crowding yang memengaruhi waktu tanggap.`,
        action: "Membakukan sistem bed management real-time dan audit response time harian sebagai instrumen kendali mutu utama IGD.",
      }),
    };
  }

  // 21. Gizi / Makanan Pasien
  if (lower.includes("gizi") || lower.includes("makanan") || lower.includes("diet") || lower.includes("sisa makan")) {
    return {
      key: "gizi_pgrs",
      standardRef:
        "Permenkes RI No. 78 Tahun 2013 tentang Pedoman Pelayanan Gizi Rumah Sakit (PGRS), Kepmenkes RI No. 129/Menkes/SK/II/2008 tentang SPM RS, serta STARKES Kemenkes RI Bab PAP",
      clinicalScope:
        "mutu penyelenggaraan makanan dan asuhan gizi pasien rawat inap meliputi ketepatan pemberian diet, ketepatan waktu distribusi makanan, serta pengendalian sisa makanan pasien",
      successDriver:
        "ketepatan pengecekan label identitas dan jenis diet sebelum distribusi, kesesuaian variasi menu dan cita rasa, serta koordinasi edukasi gizi antara nutrisionis dan perawat ruangan",
      fluctuationCause:
        "perubahan instruksi diet mendadak yang belum segera tersampaikan ke instalasi gizi, faktor penurunan nafsu makan klinis pasien, maupun kendala ketepatan jam distribusi makanan ke ruang perawatan",
      picPrimary: "Kepala Instalasi Gizi",
      rekomendasi: (ctx, _stats) => [
        `Memperkuat verifikasi ganda (double check) label identitas pasien dan jenis diet pada tahap pemorsian serta sebelum penyajian makanan ke pasien di ruang rawat inap.`,
        `Melaksanakan evaluasi berkala siklus menu, cita rasa, suhu penyajian, dan tampilan makanan guna menekan angka sisa makanan serta meningkatkan asupan nutrisi pasien.`,
        `Mempercepat alur komunikasi perubahan instruksi diet antara ruang rawat inap dan Instalasi Gizi melalui SIMRS/formulir pesanan diet terintegrasi.`,
        `Melakukan pemantauan rutin capaian mutu pelayanan gizi terhadap standar (${ctx.opTargetText}) dan menyusun langkah perbaikan bersama Bidang Penunjang dan Komite Mutu.`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melaksanakan audit ketepatan pemberian diet, ketepatan waktu distribusi makanan, dan pengukuran sisa makanan pasien secara berkala di ruang rawat inap.",
          pic: "Kepala Instalasi Gizi & Ahli Gizi Ruangan",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Melakukan uji organoleptik (rasa, aroma, suhu, tekstur) serta evaluasi siklus menu bersama tim pengolah makanan dan perwakilan pasien/ruangan.",
          pic: "Instalasi Gizi",
          targetWaktu: "Bulanan",
        },
        {
          kegiatan: "Menyelenggarakan edukasi dan konseling gizi terstruktur bagi pasien rawat inap dengan risiko malnutrisi atau sisa makanan tinggi.",
          pic: "Nutrisionis / Dietisien",
          targetWaktu: "Harian (sesuai skrining gizi)",
        },
        {
          kegiatan: "Melaporkan rekapitulasi capaian mutu gizi dan tindak lanjut perbaikan layanan pada rapat koordinasi Komite Mutu.",
          pic: `Kepala Instalasi Gizi & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Mewujudkan pelayanan gizi dan penyelenggaraan makanan pasien yang aman, tepat diet, dan memenuhi standar (${ctx.opTargetText}) sesuai PGRS.`,
        do: "Verifikasi ganda label diet saat pemorsian, sinkronisasi perubahan diet dengan ruangan, dan evaluasi mutu cita rasa menu berkala.",
        study: `Menganalisis capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) untuk memetakan jenis diet atau ruangan dengan penyimpangan terbanyak.`,
        action: "Menjadikan audit ketepatan diet dan evaluasi siklus menu sebagai standar kendali mutu rutin Instalasi Gizi.",
      }),
    };
  }

  // 22. Laboratorium Umum (selain nilai kritis)
  if (lower.includes("laboratorium") || lower.includes("spesimen") || lower.includes("darah")) {
    return {
      key: "laboratorium_umum",
      standardRef:
        "Permenkes RI No. 43 Tahun 2013 tentang Cara Penyelenggaraan Laboratorium Klinik yang Baik, Kepmenkes RI No. 129/Menkes/SK/II/2008 tentang SPM RS, serta STARKES Kemenkes RI Bab PP",
      clinicalScope:
        "mutu pelayanan laboratorium klinik mencakup ketepatan tahap pra-analitik, analitik, dan pasca-analitik serta ketepatan waktu tunggu hasil pemeriksaan",
      successDriver:
        "kepatuhan pelaksanaan pemantapan mutu internal (PMI) harian, verifikasi identitas spesimen yang ketat, serta pemanfaatan sistem LIS secara optimal",
      fluctuationCause:
        "peningkatan beban pemeriksaan pada jam sibuk pagi hari, kendala pemeliharaan alat atau ketersediaan reagensia, serta ketidaksesuaian pengambilan/pelabelan spesimen pada tahap pra-analitik",
      picPrimary: "Kepala Instalasi Laboratorium",
      rekomendasi: (ctx, _stats) => [
        `Memastikan pelaksanaan Pemantapan Mutu Internal (PMI) setiap hari sebelum pelayanan serta keikutsertaan aktif pada Pemantapan Mutu Eksternal (PME) sesuai standar laboratorium klinik.`,
        `Memperkuat ketepatan tahap pra-analitik (verifikasi identitas pasien, kesesuaian tabung, dan kualitas spesimen) guna mencegah pengulangan pengambilan sampel.`,
        `Mengoptimalkan pengelolaan stok reagensia dan pemeliharaan preventif instrumen analisis untuk menjaga kelancaran waktu tunggu hasil pemeriksaan.`,
        `Melaksanakan evaluasi capaian indikator mutu laboratorium setiap bulan terhadap standar (${ctx.opTargetText}) bersama Bidang Penunjang dan Komite Mutu.`,
      ],
      rtl: (ctx, _stats, nextEvalWindow) => [
        {
          kegiatan: "Melakukan monitoring harian hasil PMI, validasi waktu tunggu hasil pemeriksaan, serta pencatatan insiden penolakan/pengulangan spesimen.",
          pic: "Kepala Instalasi Laboratorium & PIC Data",
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: "Melaksanakan pengecekan berkala ketersediaan buffer stock reagensia dan jadwal kalibrasi/perawatan preventif alat laboratorium.",
          pic: "Penanggung Jawab Logistik Lab & IPSRS",
          targetWaktu: "Mingguan / berkala",
        },
        {
          kegiatan: "Memberikan sosialisasi ulang prosedur pengambilan dan pengiriman spesimen yang benar kepada perawat unit pengirim sampel.",
          pic: "Analis Laboratorium & Kepala Ruangan",
          targetWaktu: "Triwulanan",
        },
        {
          kegiatan: "Menyajikan laporan kinerja mutu laboratorium dan rencana tindak lanjut perbaikan pada rapat evaluasi Komite Mutu.",
          pic: `Kepala Instalasi Laboratorium & ${picProfile}`,
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ],
      pdsa: (ctx, stats) => ({
        plan: `Memastikan pelayanan laboratorium klinik berlangsung akurat, tepat waktu, dan memenuhi standar (${ctx.opTargetText}) sesuai Permenkes No. 43 Tahun 2013.`,
        do: "Pelaksanaan PMI harian, verifikasi ketat spesimen pra-analitik, serta pemantauan waktu tunggu hasil melalui LIS.",
        study: `Mengevaluasi capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) untuk mengidentifikasi hambatan pada fase pra-analitik, analitik, atau pasca-analitik.`,
        action: "Membakukan audit ketepatan spesimen dan pemeliharaan preventif alat sebagai instrumen kendali mutu rutin Instalasi Laboratorium.",
      }),
    };
  }

  // Fallback Category-Aware Standard Spec (INM, IMP-RS, IMP-Unit, SPM, IKP)
  const categoryStandardMap: Record<string, string> = {
    INM: "Permenkes RI No. 30 Tahun 2022 tentang Indikator Nasional Mutu Pelayanan Kesehatan serta STARKES Kemenkes RI Bab PMKP",
    "IMP-RS":
      "Standar Akreditasi Rumah Sakit Kemenkes RI (STARKES) Bab Peningkatan Mutu dan Keselamatan Pasien (PMKP) serta Profil Indikator Mutu Prioritas RS",
    "IMP-Unit":
      "Standar Akreditasi Rumah Sakit Kemenkes RI (STARKES) Bab PMKP serta Standar Operasional Prosedur (SOP) Indikator Mutu Prioritas Unit",
    SPM: "Kepmenkes RI No. 129/Menkes/SK/II/2008 tentang Standar Pelayanan Minimal Rumah Sakit serta STARKES Kemenkes RI",
    IKP: "Permenkes RI No. 11 Tahun 2017 tentang Keselamatan Pasien serta STARKES Kemenkes RI Bab PMKP & SKP",
  };

  const dimensionNote =
    profile.quality_dimension && profile.quality_dimension !== "—"
      ? ` pada dimensi mutu ${profile.quality_dimension}`
      : "";

  return {
    key: `general_${cat.toLowerCase()}`,
    standardRef:
      categoryStandardMap[cat] ||
      "Standar Akreditasi Rumah Sakit Kemenkes RI (STARKES) Bab PMKP",
    clinicalScope: `pelaksanaan standar mutu pelayanan indikator "${title}"${dimensionNote}`,
    successDriver:
      "kepatuhan petugas terhadap Standar Operasional Prosedur (SOP), ketertiban dokumentasi harian, serta pengawasan melekat oleh kepala unit",
    fluctuationCause:
      "variasi kepatuhan implementasi SOP antar petugas/shift, kendala teknis pencatatan data numerator-denominator, serta tingginya dinamika beban pelayanan di unit terkait",
    picPrimary: picProfile,
    rekomendasi: (ctx, stats) => {
      const focus = getFocusUnitPhrase(stats, "unit pelaksana terkait");
      const weakMonth = getWeakMonthPhrase(stats, ctx.isReverse);
      return [
        `Melaksanakan evaluasi kepatuhan pelaksanaan SOP serta audit akar masalah secara terstruktur bersama kepala unit dan PIC Data pada ${focus}${weakMonth ? `, ${weakMonth}` : ""}.`,
        `Memastikan validitas, akurasi, dan ketepatan waktu pencatatan numerator serta denominator pada aplikasi OPTIMUS paling lambat tanggal 5 setiap bulan sesuai profil indikator.`,
        `Memperkuat supervisi lapangan, pendampingan teknis (coaching), dan sosialisasi ulang standar prosedur operasional kepada seluruh petugas pelaksana lintas shift.`,
        `Melaksanakan pemantauan tren capaian secara berkala dan membahas tindak lanjut perbaikan terhadap target standar (${ctx.opTargetText}) pada Rapat Koordinasi Komite Mutu.`,
      ];
    },
    rtl: (ctx, stats, nextEvalWindow) => {
      const focus = getFocusUnitPhrase(stats, "unit layanan terkait");
      return [
        {
          kegiatan: `Melaksanakan validasi kelengkapan data harian (numerator dan denominator) serta audit kepatuhan SOP indikator "${title}" pada ${focus}.`,
          pic: picProfile,
          targetWaktu: nextEvalWindow,
        },
        {
          kegiatan: `Melakukan pembinaan berjenjang dan sosialisasi ulang instruksi kerja bagi petugas pelaksana guna menutup kesenjangan terhadap target standar (${ctx.opTargetText}).`,
          pic: `Kepala Unit & ${picProfile}`,
          targetWaktu: "Dua mingguan / apel rutin unit",
        },
        {
          kegiatan: "Mengidentifikasi kendala sarana, alur kerja, maupun sumber daya yang memengaruhi stabilitas capaian dan mengusulkan langkah mitigasi kepada bidang terkait.",
          pic: "Kepala Unit & Bidang Pelayanan/Penunjang",
          targetWaktu: "Bulanan",
        },
        {
          kegiatan: `Mendokumentasikan hasil evaluasi capaian ${ctx.periodMeta.longPeriodName} beserta progres perbaikan dalam laporan resmi Rapat Koordinasi Komite Mutu.`,
          pic: "Komite Mutu & Kepala Unit Terkait",
          targetWaktu: `Akhir ${ctx.periodMeta.shortPeriod}`,
        },
      ];
    },
    pdsa: (ctx, stats) => ({
      plan: `Merumuskan langkah pengendalian dan perbaikan terukur agar capaian indikator "${title}" memenuhi serta mempertahankan standar (${ctx.opTargetText}).`,
      do: `Pelaksanaan sosialisasi SOP, pencatatan harian oleh ${picProfile}, serta supervisi langsung di ${getFocusUnitPhrase(stats, "unit terkait")}.`,
      study: `Menganalisis tren capaian ${ctx.periodMeta.longPeriodName} (${stats.avgCapText}%) dan mengevaluasi faktor penyebab fluktuasi antar bulan maupun antar unit.`,
      action: "Menetapkan hasil evaluasi dan koreksi yang terbukti efektif sebagai prosedur tetap dalam siklus peningkatan mutu periode berikutnya.",
    }),
  };
}

function buildAnalisaNarrative(
  ctx: GrafikAnalysisInput,
  stats: GrafikRealtimeStats,
  spec: IndicatorDomainSpec,
): string {
  const title = ctx.profile.indicator_title || "Indikator Mutu";
  const periodLabel = ctx.periodMeta.longPeriodName;
  const totalMonthsInPeriod = ctx.periodMeta.months.length;
  const picLabel =
    (ctx.profile.person_responsible || "").trim() &&
    (ctx.profile.person_responsible || "").trim() !== "—"
      ? ctx.profile.person_responsible.trim()
      : spec.picPrimary;

  // Empty data state — still authoritative, standards-grounded, and informative
  if (!ctx.hasData) {
    const numInfo =
      ctx.profile.numerator && ctx.profile.numerator !== "—"
        ? ` dengan komponen numerator (${ctx.profile.numerator})`
        : "";
    const denInfo =
      ctx.profile.denominator && ctx.profile.denominator !== "—"
        ? ` dan denominator (${ctx.profile.denominator})`
        : "";
    return `Berdasarkan pemantauan pada periode ${periodLabel} di UOBK RSUD Al-Mulk, belum terdapat data observasi yang terinput untuk indikator "${title}" (target standar ${ctx.opTargetText} mengacu pada ${spec.standardRef}). Pengumpulan data secara berkala dan akurat${numInfo}${denInfo} sangat diperlukan untuk menilai tingkat kepatuhan, stabilitas tren bulanan, serta kesenjangan mutu pelayanan secara real-time. Sehubungan dengan hal tersebut, ${picLabel} bersama PIC Data unit terkait diharapkan segera melakukan penginputan dan validasi data melalui Menu Input Data paling lambat tanggal 5 bulan berikutnya agar evaluasi mutu serta siklus perbaikan berkelanjutan (PDSA) dapat berjalan optimal.`;
  }

  // 1. Coverage & real-time sample phrasing
  const measuredMonthsNames = stats.measuredCells.map((c) => c.monthName);
  const measuredBreakdown = stats.measuredCells
    .map((c) => `${c.monthName} ${formatIdDecimal(c.capaian ?? 0)}%`)
    .join(", ");

  const coveragePhrase =
    totalMonthsInPeriod === 1
      ? `pada bulan ${measuredMonthsNames[0]}`
      : stats.measuredCells.length === totalMonthsInPeriod
        ? `yang mencakup seluruh ${totalMonthsInPeriod} bulan pengamatan (${measuredBreakdown})`
        : `yang tercatat pada ${stats.measuredCells.length} dari ${totalMonthsInPeriod} bulan pengamatan (${measuredBreakdown})`;

  const samplePhrase = stats.hasNumeratorDenominator
    ? `dari total akumulasi ${formatIdInteger(stats.numeratorTotal)} terhadap ${formatIdInteger(stats.denominatorTotal)} observasi/kasus`
    : `berdasarkan ${formatIdInteger(stats.inputCount)} catatan pelaporan unit`;

  // 2. Overall status framing
  let overallCondition = "terkendali dan memenuhi standar mutu yang ditetapkan";
  let complianceClause = `nilai akumulasi capaian sebesar ${stats.avgCapText}% (${samplePhrase}) telah memenuhi target standar ${ctx.opTargetText}${stats.gapNum > 0 ? ` dengan margin positif sebesar ${stats.gapText}%` : ""} sesuai ${spec.standardRef}`;

  if (ctx.status === "Mendekati Target") {
    overallCondition =
      "cukup baik namun masih memerlukan penguatan konsistensi agar mencapai standar penuh";
    complianceClause = `nilai akumulasi capaian tercatat sebesar ${stats.avgCapText}% (${samplePhrase}), masih berada ${stats.gapText}% ${ctx.isReverse ? "di atas ambang batas maksimum" : "di bawah"} target standar ${ctx.opTargetText} yang dipersyaratkan dalam ${spec.standardRef}`;
  } else if (ctx.status === "Belum Tercapai") {
    overallCondition =
      "memerlukan perhatian prioritas dan intervensi perbaikan terstruktur";
    complianceClause = `nilai akumulasi capaian baru mencapai ${stats.avgCapText}% (${samplePhrase}), sehingga masih terdapat kesenjangan (gap) sebesar ${stats.gapText}% ${ctx.isReverse ? "melebihi ambang batas toleransi" : "di bawah"} target standar ${ctx.opTargetText} sesuai ${spec.standardRef}`;
  }

  const s1 = `Berdasarkan hasil pemantauan dan evaluasi terhadap ${spec.clinicalScope} pada indikator "${title}" di UOBK RSUD Al-Mulk sepanjang periode ${periodLabel} ${coveragePhrase}, secara umum kinerja mutu pelayanan berada dalam kondisi ${overallCondition}.`;

  const s2 = `Secara kuantitatif, ${complianceClause}.`;

  // 3. Monthly trajectory, stability, and unmeasured months notice
  let s3 = "";
  if (stats.measuredCells.length >= 2) {
    const consistencyClause =
      stats.unmetMonths.length === 0
        ? `dengan seluruh ${stats.metMonths.length} bulan terukur konsisten memenuhi target`
        : stats.metMonths.length === 0
          ? `di mana seluruh ${stats.unmetMonths.length} bulan terukur masih belum mencapai target standar`
          : `dengan ${stats.metMonths.length} bulan memenuhi standar dan ${stats.unmetMonths.length} bulan masih mengalami deviasi (titik ${ctx.isReverse ? "tertinggi" : "terendah"} pada ${stats.worstCell?.monthName} sebesar ${formatIdDecimal(stats.worstCell?.capaian ?? 0)}%)`;

    s3 = `Ditinjau dari dinamika antar waktu, ${stats.trendText}, ${consistencyClause}.`;
  } else {
    s3 = `Pada periode pengamatan tunggal bulan ${stats.measuredCells[0].monthName}, hasil sebesar ${stats.avgCapText}% menjadi acuan dasar evaluasi kinerja sebelum dibandingkan dengan tren bulan berikutnya.`;
  }

  if (stats.unmeasuredCells.length > 0 && totalMonthsInPeriod > 1) {
    const missingNames = stats.unmeasuredCells.map((c) => c.monthName).join(", ");
    s3 += ` Sementara itu, data bulan ${missingNames} belum terinput sehingga perlu segera dilengkapi agar gambaran tren periode berjalan utuh.`;
  }

  // 4. Unit-level & domain root-cause diagnostics (mirrors the crisp contrast in the reference example)
  let s4 = "";
  if (stats.compliantUnits.length > 0 && stats.laggingUnits.length > 0) {
    s4 = `Pada tingkat unit layanan, ${formatUnitList(stats.compliantUnits)} menunjukkan kinerja terkendali dan memenuhi baku mutu berkat ${spec.successDriver}. Sementara itu, pada ${formatUnitList(stats.laggingUnits, true)} teridentifikasi fluktuasi serta kesenjangan capaian yang dipicu oleh ${spec.fluctuationCause}.`;
  } else if (stats.compliantUnits.length > 0 && stats.laggingUnits.length === 0) {
    s4 = `Pada seluruh unit pelapor (${formatUnitList(stats.compliantUnits)}), pelaksanaan indikator berjalan terkendali dan memenuhi standar mutu berkat ${spec.successDriver}.`;
    if (stats.unmetMonths.length > 0 && stats.worstCell) {
      s4 += ` Meskipun demikian, fluktuasi sementara yang sempat muncul pada bulan ${stats.worstCell.monthName} (${formatIdDecimal(stats.worstCell.capaian ?? 0)}%) tetap perlu diwaspadai karena berpotensi dipengaruhi oleh ${spec.fluctuationCause}.`;
    }
  } else if (stats.laggingUnits.length > 0 && stats.compliantUnits.length === 0) {
    s4 = `Pada unit pelapor (${formatUnitList(stats.laggingUnits, true)}), capaian belum memenuhi baku mutu yang dipersyaratkan, yang secara operasional dipengaruhi oleh ${spec.fluctuationCause}.`;
  } else if (ctx.status === "Tercapai") {
    s4 = `Kinerja positif ini didukung oleh ${spec.successDriver}, sehingga standar pelayanan klinis dan keselamatan pasien tetap terjaga secara optimal.`;
  } else {
    s4 = `Kondisi kesenjangan capaian tersebut secara operasional berkaitan erat dengan ${spec.fluctuationCause}, sehingga diperlukan langkah korektif yang terukur pada titik kritis pelayanan.`;
  }

  // 5. Governance & CQI closing statement
  let s5 = "";
  if (ctx.status === "Tercapai") {
    s5 = `Guna menjaga keberlanjutan mutu dan mencegah penurunan kinerja pada periode mendatang, monitoring berkala, validasi data tepat waktu, serta supervisi oleh ${picLabel} dan Komite Mutu tetap perlu dipertahankan secara konsisten.`;
  } else if (ctx.status === "Mendekati Target") {
    s5 = `Oleh karena itu, penguatan supervisi lapangan, pembinaan terarah pada titik deviasi, serta pelaksanaan rencana tindak lanjut dan siklus PDSA bersama ${picLabel} dan Komite Mutu menjadi prioritas agar target ${ctx.opTargetText} tercapai penuh pada periode berikutnya.`;
  } else {
    s5 = `Sehubungan dengan kondisi tersebut, diperlukan evaluasi akar masalah (root cause analysis) secara komprehensif bersama kepala unit, ${picLabel}, serta Komite Mutu yang diikuti implementasi rencana tindak lanjut dan siklus PDSA secara ketat untuk mempercepat pemulihan capaian sesuai standar.`;
  }

  return `${s1} ${s2} ${s3} ${s4} ${s5}`;
}

interface DomainPdsaDetail {
  planStrategy: string;
  doPrimary: string;
  doTraining: string;
  doControl: string;
  studyLens: string;
  actionCorrective: string;
  actionInstitutionalize: string;
}

const DOMAIN_PDSA_PROFILES: Record<string, DomainPdsaDetail> = {
  hand_hygiene: {
    planStrategy:
      "penguatan audit observasi langsung berbasis WHO Five Moments (minimal 200 peluang/bulan lintas profesi), pemenuhan titik handrub di setiap tempat tidur/koridor, pemasangan poster 6 langkah cuci tangan, serta pengingat rutin saat apel ruangan",
    doPrimary:
      "Tim IPCN/IPCLN melaksanakan observasi kepatuhan kebersihan tangan secara terjadwal dan acak lintas profesi (dokter, perawat, bidan, dan penunjang), melengkapi titik handrub/wastafel, dan memasang media pengingat 5 momen di area klinis.",
    doTraining:
      "Menyelenggarakan refresh training dan bedside coaching teknik 6 langkah cuci tangan serta WHO Five Moments bagi seluruh PPA dan petugas baru di unit pelayanan.",
    doControl:
      "Mencatat hasil observasi peluang kepatuhan kebersihan tangan pasca-intervensi beserta pengecekan ketersediaan handrub tiap shift dan menginputkannya pada aplikasi OPTIMUS.",
    studyLens:
      "stratifikasi kepatuhan berdasarkan profesi pemberi asuhan, kelima momen WHO (khususnya sebelum menyentuh pasien dan setelah menyentuh lingkungan pasien), serta pengaruh beban kerja dan ketersediaan handrub",
    actionCorrective:
      "mengintensifkan pengingat personal (spot coaching), audit tambahan pada momen dengan kepatuhan terendah, serta pengisian ulang segera titik handrub yang sering kosong",
    actionInstitutionalize:
      "membakukan SOP pengecekan titik handrub pada daftar tilik operan shift, umpan balik capaian per profesi pada rapat bulanan Komite PPI/Mutu, dan supervisi rutin kepala ruangan",
  },
  apd: {
    planStrategy:
      "penegakan kepatuhan pemakaian dan pelepasan (donning & doffing) APD sesuai matriks risiko transmisi kontak, droplet, dan airborne, pemasangan panduan visual di area tindakan, serta jaminan buffer stock APD",
    doPrimary:
      "IPCN/IPCLN dan kepala ruangan menerapkan pengawasan kepatuhan APD pada tindakan berisiko tinggi (IGD, IBS, ICU, isolasi, laboratorium) serta memastikan kelengkapan paket APD pada setiap troli tindakan.",
    doTraining:
      "Mengadakan pelatihan ulang dan simulasi praktik urutan donning & doffing APD sesuai indikasi risiko paparan bagi petugas klinis maupun orientasi pegawai baru.",
    doControl:
      "Mengumpulkan data observasi kepatuhan penggunaan APD dan hasil rekonsiliasi stok APD mingguan pasca-implementasi untuk divalidasi pada aplikasi OPTIMUS.",
    studyLens:
      "kesesuaian jenis APD terhadap indikasi transmisi, pemetaan ketidakpatuhan per profesi dan shift jaga, serta ketersediaan logistik APD di ruang tindakan",
    actionCorrective:
      "memberikan teguran edukatif langsung di lapangan, menambah stok penyangga pada ruang berisiko tinggi, dan menyederhanakan akses troli APD di titik tindakan",
    actionInstitutionalize:
      "membakukan verifikasi kelengkapan APD dalam checklist operan shift serta evaluasi kepatuhan APD berkala pada rapat Komite PPI dan Manajemen RS",
  },
  identifikasi_pasien: {
    planStrategy:
      "penerapan verifikasi aktif minimal dua identitas pasien (Nama Lengkap & Tanggal Lahir/No. RM) sebelum pemberian obat, produk darah, pengambilan spesimen, dan tindakan medis sesuai SKP 1",
    doPrimary:
      "Sub Komite Keselamatan Pasien dan kepala unit menerapkan verifikasi aktif dengan pertanyaan terbuka pada seluruh titik tindakan serta memastikan pemasangan gelang identitas akurat sejak dari TPPRI/Admisi.",
    doTraining:
      "Melaksanakan sosialisasi ulang SPO identifikasi pasien dan bedside teaching verifikasi aktif dua identitas kepada perawat, bidan, analis, farmasis, dan petugas baru saat serah terima pasien.",
    doControl:
      "Melakukan pengumpulan data audit acak kepatuhan identifikasi pada setiap momen krusial SKP 1 serta pengecekan printer/pita gelang mingguan untuk dicatat di OPTIMUS.",
    studyLens:
      "kepatuhan tiap momen kritis SKP 1 (pemberian obat, transfusi, sampel, tindakan), penelusuran kejadian nyaris cedera (KNC) salah identifikasi, serta keterbacaan fisik gelang identitas",
    actionCorrective:
      "melakukan coaching personal bagi petugas yang masih menerapkan verifikasi pasif, penggantian segera gelang rusak/pudar, serta audit tambahan pada shift dengan kepatuhan rendah",
    actionInstitutionalize:
      "menegakkan kebijakan zero tolerance salah identifikasi, memasukkan cek gelang identitas dalam ronde harian, dan menjadikannya SOP keselamatan pasien wajib seluruh unit",
  },
  sc_emergensi: {
    planStrategy:
      "optimalisasi jalur cepat (code obstetri / fast-track) lintas unit VK/IGD–IBS–Anestesi–Bank Darah serta kesiagaan ruang OK dan paket emergensi 24 jam agar insisi SC kategori I terlaksana ≤ 30 menit",
    doPrimary:
      "Tim PONEK dan IBS mengaktifkan jalur cepat code obstetri 24 jam dengan satu ruang OK siaga, set instrumen steril, serta troli obat anestesi emergensi siap pakai.",
    doTraining:
      "Menyelenggarakan simulasi berkala (drill) aktivasi code obstetri dan koordinasi cepat lintas profesi (Obgyn, Anestesi, Bidan VK, Perawat OK, dan Bank Darah).",
    doControl:
      "Mengumpulkan data timestamp detail setiap kasus SC emergensi (jam keputusan, tiba OK, anestesi, hingga insisi) pasca-implementasi dan memvalidasinya di OPTIMUS.",
    studyLens:
      "audit selisih menit pada tiap tahapan pra-insisi (persetujuan tindakan/informed consent, transfer pasien, kesiapan darah/penunjang, dan respon tim bedah-anestesi)",
    actionCorrective:
      "memangkas bottleneck pada tahapan yang melampaui batas waktu, mempercepat alur persetujuan tindakan darurat, serta mengevaluasi kesiagaan tim jaga on-call",
    actionInstitutionalize:
      "membakukan SOP aktivasi jalur cepat code obstetri 24 jam, daftar tilik paket emergensi SC setiap pergantian shift, dan audit kasus > 30 menit bersama Bidang Yanmed",
  },
  waktu_tunggu_rajal: {
    planStrategy:
      "penataan kedisiplinan jam mulai praktik DPJP, optimalisasi pendaftaran daring/anjungan mandiri, percepatan asesmen awal perawat poli, dan kelancaran e-RM agar waktu tunggu rawat jalan ≤ 60 menit",
    doPrimary:
      "Kepala Instalasi Rawat Jalan mengawal ketepatan jam buka setiap poliklinik, menyelaraskan jadwal visite/operasi DPJP bersama Bidang Yanmed, dan menata pembagian petugas pada jam puncak pagi.",
    doTraining:
      "Melakukan sosialisasi alur pendaftaran daring (Mobile JKN/anjungan), ketepatan waktu asesmen awal keperawatan, serta pemanfaatan e-RM cepat kepada staf pendaftaran dan poliklinik.",
    doControl:
      "Mengumpulkan data timestamp waktu tunggu dari pendaftaran hingga pemeriksaan dokter berbasis SIMRS pada seluruh poliklinik pasca-perbaikan untuk direkap di OPTIMUS.",
    studyLens:
      "analisis timestamp SIMRS tiap tahap layanan (pendaftaran, asesmen perawat, hingga dokter) per poliklinik guna memetakan jam puncak antrean dan pemicu keterlambatan > 60 menit",
    actionCorrective:
      "menyesuaikan jadwal praktik DPJP yang beririsan dengan visite/operasi, menambah dukungan perawat asesmen pada poli bervolume tinggi, serta membenahi kendala teknis antrean/e-RM",
    actionInstitutionalize:
      "menjadikan laporan timestamp waktu tunggu SIMRS per poliklinik sebagai SOP monitoring bulanan Bidang Yanmed dan Komite Medik",
  },
  penundaan_operasi: {
    planStrategy:
      "penguatan skrining kelayakan pra-anestesi dan daftar tilik kesiapan pra-operasi secara tuntas H-1 disertai penjadwalan kamar operasi realistis agar penundaan operasi elektif tetap < 5%",
    doPrimary:
      "Kepala IBS bersama Kepala Ruang Rawat Inap menerapkan verifikasi final daftar pasien operasi elektif setiap sore H-1 (kelayakan anestesi, penunjang, izin tindakan, dan ketersediaan darah) serta pemantauan turnover time.",
    doTraining:
      "Mensosialisasikan daftar tilik kesiapan pra-bedah H-1 dan koordinasi waktu persiapan instrumen steril kepada tim bedah, anestesi, perawat rawat inap, dan unit CSSD.",
    doControl:
      "Mengumpulkan data seluruh jadwal operasi elektif dan mencatat kategori penyebab setiap penundaan > 1 jam pasca-implementasi untuk dilaporkan melalui OPTIMUS.",
    studyLens:
      "klasifikasi akar penyebab penundaan (kondisi klinis pasien, kesiapan penunjang/darah, instrumen steril/sarana, jadwal operator/anestesi, atau pergeseran kasus emergensi)",
    actionCorrective:
      "memperketat verifikasi kelayakan klinis H-1, menata alokasi slot cadangan kasus emergensi, dan mempercepat proses pembersihan/sterilisasi antar tindakan bersama CSSD",
    actionInstitutionalize:
      "membakukan checklist pra-bedah H-1 sebagai syarat penguncian jadwal operasi elektif dan menetapkan standar turnover time kamar operasi dalam SOP IBS",
  },
  visite_dokter: {
    planStrategy:
      "penyelarasan jadwal visite pagi DPJP (06.00–14.00 WIB) sebelum jam poliklinik/operasi, penguatan peran perawat penanggung jawab asuhan (PPJA), dan ketertiban dokumentasi jam visite pada CPPT/e-RM",
    doPrimary:
      "PPJA ruangan menyiapkan status klinis serta hasil penunjang pasien sebelum visite dan melakukan konfirmasi aktif kepada DPJP sebelum pukul 14.00 WIB.",
    doTraining:
      "Mensosialisasikan kesepakatan jam visite standar (06.00–14.00 WIB), mekanisme dokter pengganti/delegasi, serta kewajiban pencatatan jam visite pada CPPT/e-RM kepada SMF dan PPJA.",
    doControl:
      "Mengumpulkan data rekapitulasi harian kepatuhan jam visite DPJP per ruangan dan per SMF pasca-implementasi untuk divalidasi pada aplikasi OPTIMUS.",
    studyLens:
      "pemetaan kepatuhan waktu visite per DPJP, per SMF, dan per ruangan beserta identifikasi hari praktik sibuk maupun ketidaklengkapan pencatatan jam pada CPPT",
    actionCorrective:
      "menyampaikan umpan balik personal melalui Komite Medik/Bidang Yanmed, mengatur ulang jadwal visite yang berbenturan dengan poli, dan mengaktifkan pengingat ruangan pukul 12.00 WIB",
    actionInstitutionalize:
      "mengintegrasikan laporan kepatuhan visite per SMF ke evaluasi kinerja klinis rutin Komite Medik & Bidang Yanmed serta membakukan mekanisme pendelegasian visite resmi",
  },
  hasil_kritis_lab: {
    planStrategy:
      "penegakan pelaporan nilai kritis laboratorium ≤ 30 menit sejak validasi melalui alert otomatis LIS, komunikasi efektif TBAK (read-back), serta direktori eskalasi kontak cepat 24 jam",
    doPrimary:
      "Analis laboratorium segera menghubungi perawat jaga/dokter jaga/DPJP saat nilai kritis tervalidasi pada LIS menggunakan metode TBAK dan menerapkan eskalasi kontak bila tidak direspons dalam 5 menit.",
    doTraining:
      "Melaksanakan sosialisasi ulang daftar ambang nilai kritis terbaru, skrip komunikasi read-back TBAK, dan alur eskalasi berjenjang bagi analis lab, perawat ruangan, dan dokter jaga.",
    doControl:
      "Mengumpulkan data log 100% insiden nilai kritis (jam validasi, jam lapor, metode TBAK, dan penerima laporan) pasca-implementasi untuk divalidasi di OPTIMUS.",
    studyLens:
      "audit selisih menit dari hasil tervalidasi hingga diterima klinisi, kelengkapan dokumentasi TBAK di CPPT, serta hambatan sambungan komunikasi pada shift sore/malam",
    actionCorrective:
      "memperbarui nomor kontak cepat jaga secara berkala, menindaklanjuti setiap kasus > 30 menit secara langsung, serta mengaktifkan jalur cadangan komunikasi antar unit",
    actionInstitutionalize:
      "membakukan SOP eskalasi komunikasi nilai kritis 24 jam dan menetapkan audit 100% log nilai kritis sebagai pengawasan wajib Instalasi Laboratorium dan Tim SKP 2",
  },
  fornas: {
    planStrategy:
      "peningkatan kepatuhan peresepan pasien JKN sesuai Formularium Nasional (Fornas) melalui penandaan e-Resep SIMRS, pengamanan buffer stock obat esensial, dan substitusi terapeutik oleh apoteker",
    doPrimary:
      "Instalasi Farmasi dan Tim IT memperbarui master data obat Fornas beserta penandaan alert pada e-Resep, menjaga stok obat Fornas fast-moving, serta menjalankan konfirmasi substitusi terapeutik.",
    doTraining:
      "Menyelenggarakan sosialisasi daftar obat Formularium Nasional terbaru dan mekanisme substitusi terapeutik kepada DPJP, SMF, dan apoteker klinis bersama KFT.",
    doControl:
      "Mengumpulkan data audit bulanan proporsi R/ sesuai Fornas terhadap total R/ pasien JKN per SMF pasca-implementasi untuk diinputkan pada OPTIMUS.",
    studyLens:
      "pemetaan persentase kepatuhan Fornas per SMF/DPJP, daftar item obat non-Fornas yang paling sering diresepkan, serta identifikasi pemicu (kekosongan e-Katalog vs preferensi klinis)",
    actionCorrective:
      "mengamankan pengadaan alternatif untuk obat Fornas yang kosong dari distributor dan memberikan umpan balik terarah kepada SMF dengan angka resep non-Fornas tinggi",
    actionInstitutionalize:
      "menjadikan audit kepatuhan Fornas per SMF sebagai agenda rutin Komite Farmasi & Terapi (KFT) bersama Komite Medik serta dasar pemutakhiran Formularium RS",
  },
  clinical_pathway: {
    planStrategy:
      "penyelarasan tata laksana medis berbasis PPK dan Clinical Pathway (CP) pada lima diagnosa prioritas mencakup kesesuaian lama hari rawat (LOS), terapi obat, dan pemeriksaan penunjang",
    doPrimary:
      "Manajer Pelayanan Pasien (MPP) dan PPJA melakukan pemantauan konkuren lembar CP selama perawatan serta berkoordinasi dini dengan DPJP bila muncul varian protokol.",
    doTraining:
      "Melaksanakan sosialisasi protokol Clinical Pathway prioritas dan tata cara pengisian lembar CP/e-RM kepada seluruh DPJP, perawat ruangan, farmasi klinis, dan gizi.",
    doControl:
      "Mengumpulkan data audit retrospektif kepatuhan komponen LOS, penunjang, dan terapi pada rekam medis pasien pulang pasca-implementasi untuk direkap di OPTIMUS.",
    studyLens:
      "klasifikasi varian CP pada tiga komponen utama (LOS, pemeriksaan penunjang, dan terapi farmakologi) serta pembedaan antara varian terjustifikasi klinis dan penyimpangan protokol",
    actionCorrective:
      "melaksanakan diskusi audit medis lintas SMF atas varian berulang dan menyesuaikan alur penunjang/terapi agar lama hari rawat sesuai target CP",
    actionInstitutionalize:
      "membakukan pemantauan konkuren oleh MPP pada seluruh kasus diagnosa prioritas serta pemutakhiran PPK/CP berkala oleh Komite Medik",
  },
  risiko_jatuh: {
    planStrategy:
      "pemenuhan lengkap tiga pilar pencegahan risiko pasien jatuh di rawat inap (asesmen awal ≤ 24 jam, asesmen ulang berkala/saat perubahan kondisi, serta intervensi lingkungan aman sesuai SKP 6)",
    doPrimary:
      "Perawat menerapkan pengkajian skala Morse/Humpty Dumpty saat masuk dan asesmen ulang terjadwal, memasang penanda gelang kuning/segitiga risiko, serta memeriksa side rail dan kunci roda bed tiap shift.",
    doTraining:
      "Mengadakan penyegaran teknis pengisian asesmen risiko jatuh, edukasi keselamatan jatuh kepada keluarga penunggu, serta sosialisasi checklist operan shift kepada perawat ruangan.",
    doControl:
      "Mengumpulkan data audit kepatuhan tiga komponen pencegahan jatuh (asesmen awal, asesmen ulang, dan intervensi) pasca-implementasi untuk divalidasi pada OPTIMUS.",
    studyLens:
      "audit kepatuhan per komponen (asesmen awal, asesmen ulang, dan intervensi fisik/edukasi) serta pemetaan sarana pencegahan jatuh di tiap ruang rawat inap",
    actionCorrective:
      "memperbaiki segera sarana bed/handrail/penerangan bersama IPSRS, menambah pengingat asesmen ulang pada operan shift, dan melakukan coaching pada ruangan dengan deviasi",
    actionInstitutionalize:
      "membakukan verifikasi risiko jatuh pada daftar tilik operan shift keperawatan, ronde keselamatan sarana, dan evaluasi rutin Sub Komite Keselamatan Pasien",
  },
  komplain: {
    planStrategy:
      "integrasi seluruh kanal pengaduan pasien ke dalam register terpadu ber-grading risiko (Merah ≤ 1×24 jam, Kuning ≤ 3 hari, Hijau ≤ 7 hari) dengan eskalasi klarifikasi cepat dan solutif",
    doPrimary:
      "Unit Humas/PKRS menghimpun pengaduan dari loket, WhatsApp, kotak saran, dan media sosial ke satu register serta mengawal penyelesaian tepat waktu sesuai warna grading.",
    doTraining:
      "Menyelenggarakan pelatihan komunikasi terapeutik, de-eskalasi keluhan, dan service excellence bagi petugas frontliner (pendaftaran, IGD, poliklinik, kasir, dan satpam).",
    doControl:
      "Mengumpulkan data kecepatan tanggap komplain berdasarkan grading warna beserta bukti penutupan kasus pasca-implementasi untuk diinputkan di OPTIMUS.",
    studyLens:
      "evaluasi kepatuhan SLA per kategori grading (Merah, Kuning, Hijau), pemetaan tema keluhan berulang per unit, serta hambatan kecepatan klarifikasi lintas unit",
    actionCorrective:
      "mempercepat eskalasi klarifikasi ke kepala unit bila mendekati batas SLA dan membenahi langsung prosedur layanan yang paling sering dikeluhkan pasien",
    actionInstitutionalize:
      "membakukan SOP pengelolaan pengaduan satu pintu dan menjadikan analisis keluhan pasien sebagai bahan evaluasi perbaikan layanan Manajemen dan Komite Mutu",
  },
  kepuasan_pasien: {
    planStrategy:
      "penguatan mutu 9 unsur pelayanan publik sesuai Permenpan RB No. 14 Tahun 2017 melalui survei SKM representatif lintas unit dan pembenahan terarah pada unsur skor terendah",
    doPrimary:
      "Tim Humas/PKRS bersama PIC unit memperluas akses kuesioner SKM (QR digital & terpandu) di seluruh instalasi sekaligus membenahi kenyamanan ruang tunggu dan informasi antrean.",
    doTraining:
      "Melakukan sosialisasi budaya layanan prima (5S) dan tata cara pendampingan pengisian survei SKM yang objektif kepada petugas frontliner dan PIC unit.",
    doControl:
      "Mengumpulkan data kuesioner responden hingga memenuhi besaran sampel Krejcie-Morgan di seluruh instalasi pasca-perbaikan untuk direkap di OPTIMUS.",
    studyLens:
      "analisis skor Indeks Kepuasan Masyarakat (IKM) pada masing-masing 9 unsur pelayanan (U1–U9) serta perbandingan tingkat kepuasan antar instalasi layanan",
    actionCorrective:
      "memfokuskan intervensi perbaikan sarana, waktu layanan, atau perilaku petugas secara spesifik pada 2–3 unsur dengan nilai terendah",
    actionInstitutionalize:
      "membakukan publikasi hasil IKM beserta progres tindak lanjut layanan secara berkala dan menjadikannya prioritas rencana kerja tahunan UOBK RSUD Al-Mulk",
  },
  sanitasi_kesling: {
    planStrategy:
      "penjagaan baku mutu kesehatan lingkungan sesuai Permenkes No. 2 Tahun 2023 melalui kontrol residu klor aktif bebas (0,2–0,5 mg/L), penggantian berkala filter RO/UV, dan pengurasan tandon air",
    doPrimary:
      "Sanitarian dan IPSRS mengendalikan kadar residu klor harian, mengganti cartridge filter/memeriksa lampu UV setiap 3 bulan, menguras tandon air, dan menginspeksi radius 15 meter sumber air.",
    doTraining:
      "Memberikan sosialisasi SOP pemeliharaan unit RO/tandon, pengambilan sampel air aseptik, dan prosedur desinfeksi klorinasi kepada petugas sanitasi, IPSRS, dan unit terkait.",
    doControl:
      "Mengumpulkan data hasil uji laboratorium eksternal terakreditasi KAN (mikrobiologi, fisik, kimia) serta hasil resampling 24 jam pasca-klorinasi untuk diinputkan di OPTIMUS.",
    studyLens:
      "evaluasi parameter mikrobiologi (E.Coli & Total Coliform), fisik, dan kimia lintas titik sampel (Artesis, RO Lab, RO Poli Gigi, Air Minum, IPAL) termasuk pengaruh musim hujan",
    actionCorrective:
      "melakukan klorinasi ulang tandon, uji petik mandiri (resampling) 24 jam pada kran terjauh jika Total Coliform > 0/100 ml, serta memperbaiki potensi rembesan sekitar sumber air",
    actionInstitutionalize:
      "membakukan kartu kontrol pemeliharaan preventif filter RO/UV dan tandon air, SOP resampling cepat, serta laporan sanitasi triwulanan ke Komite MFK dan Manajemen",
  },
  farmasi_pkpo: {
    planStrategy:
      "penguatan mutu dan keselamatan pelayanan kefarmasian sesuai Permenkes No. 72 Tahun 2016 dan Bab PKPO/SKP 3 melalui telaah resep, double check High Alert/LASA, dan pengendalian stok ABC-VEN",
    doPrimary:
      "Apoteker dan TTK menerapkan verifikasi 7 benar dan double check independen pada obat High Alert/LASA, memisahkan alur resep racikan/non-racikan, serta menjaga stok obat kritis.",
    doTraining:
      "Menyelenggarakan pelatihan ulang pengelolaan obat High Alert/LASA, pelabelan standar, dan alur telaah resep cepat bagi apoteker, TTK, serta perawat ruang rawat.",
    doControl:
      "Mengumpulkan data audit kepatuhan double check, timestamp waktu tunggu resep, dan hasil cycle count mingguan pasca-implementasi untuk direkap pada OPTIMUS.",
    studyLens:
      "analisis waktu tunggu resep pada jam puncak, kepatuhan pelabelan/penyimpanan obat High Alert & LASA, serta akar penyebab kekosongan stok atau potensi medication error",
    actionCorrective:
      "menyesuaikan penjadwalan tenaga depo pada jam sibuk, menertibkan segera penyimpanan obat emergensi ruangan, dan mengamankan pengadaan obat stok menipis",
    actionInstitutionalize:
      "membakukan checklist supervisi bulanan penyimpanan obat di seluruh ruang perawatan serta kewajiban double check di depo farmasi dalam SOP PKPO",
  },
  komunikasi_efektif: {
    planStrategy:
      "penegakan komunikasi efektif metode SBAR/TBAK dan ketepatan autentikasi tanda tangan DPJP dalam batas waktu ≤ 1×24 jam pada setiap instruksi verbal maupun telepon sesuai SKP 2",
    doPrimary:
      "Perawat ruangan mencatat instruksi telepon berformat TBAK lengkap dengan read-back pada CPPT/e-RM serta menandai daftar instruksi menunggu autentikasi pada setiap operan shift.",
    doTraining:
      "Melakukan sosialisasi ulang teknik komunikasi SBAR/TBAK dan tata cara autentikasi digital e-RM ≤ 24 jam kepada perawat, dokter jaga, dan DPJP.",
    doControl:
      "Mengumpulkan data audit kelengkapan dokumentasi SBAR/TBAK dan kepatuhan autentikasi DPJP ≤ 1×24 jam pasca-implementasi untuk diinputkan di OPTIMUS.",
    studyLens:
      "audit kelengkapan unsur SBAR, bukti read-back TBAK, dan kepatuhan tenggat 1×24 jam berdasarkan ruangan, shift jaga (malam/akhir pekan), dan SMF terkait",
    actionCorrective:
      "mengaktifkan pengingat harian bagi instruksi telepon yang mendekati batas 24 jam dan menyampaikan umpan balik langsung melalui Bidang Yanmed/Komite Medik",
    actionInstitutionalize:
      "membakukan pengecekan daftar instruksi verbal belum terverifikasi dalam checklist operan shift keperawatan serta evaluasi rutin Tim SKP 2",
  },
  keselamatan_bedah: {
    planStrategy:
      "penerapan penuh WHO Surgical Safety Checklist (Sign In, Time Out, Sign Out) dan penandaan lokasi operasi (site marking) pada 100% tindakan bedah sesuai SKP 4 dan Bab PAB",
    doPrimary:
      "Tim kamar operasi (bedah, anestesi, perawat sirkuler) membacakan verbal checklist keselamatan bedah di tiap tahap ('no time-out, no incision') dan memverifikasi site marking di holding bay.",
    doTraining:
      "Menyelenggarakan sosialisasi ulang dan simulasi kepatuhan pembacaan verbal Sign In, Time Out, Sign Out serta aturan site marking bagi seluruh tim bedah dan IBS.",
    doControl:
      "Mengumpulkan data audit kelengkapan pengisian dan keabsahan tanda tangan seluruh tim pada 100% formulir Surgical Safety Checklist pasca-implementasi di OPTIMUS.",
    studyLens:
      "pemetaan kelengkapan tiap tahap SSC (Sign In, Time Out, Sign Out) serta evaluasi kendala kepatuhan pada tindakan bedah elektif maupun emergensi",
    actionCorrective:
      "melakukan koreksi segera bila tahap checklist belum lengkap sebelum tindakan dilanjutkan dan menyampaikan umpan balik berkala ke SMF Bedah/Anestesi",
    actionInstitutionalize:
      "menetapkan verifikasi site marking dan pembacaan verbal Time Out sebagai SOP mutlak sebelum insisi di seluruh kamar operasi",
  },
  rekam_medis: {
    planStrategy:
      "peningkatan kelengkapan pengisian, autentikasi DPJP, dan ketepatan waktu pengembalian rekam medis/resume pulang dalam ≤ 24 jam sesuai Permenkes No. 24 Tahun 2022 dan Bab MRMIK",
    doPrimary:
      "Kepala ruangan dan admin memeriksa kelengkapan resume pulang beserta tanda tangan DPJP sebelum pemulangan pasien, didukung pengaktifan mandatory fields pada e-RM.",
    doTraining:
      "Melaksanakan sosialisasi standar kelengkapan pengisian rekam medis/e-RM dan batas waktu pengembalian ≤ 24 jam kepada DPJP, perawat ruangan, dan petugas rekam medis.",
    doControl:
      "Mengumpulkan data hasil open & closed review kelengkapan berkas (KLPCM) serta ketepatan waktu pengembalian pasca-implementasi untuk direkap pada OPTIMUS.",
    studyLens:
      "pemetaan komponen rekam medis yang paling sering tidak lengkap, keterlambatan pengembalian > 24 jam per ruangan/DPJP, serta hambatan pengisian e-RM",
    actionCorrective:
      "menerapkan pengembalian cepat berkas belum lengkap (KLPCM) kepada DPJP/ruangan terkait dan menambah notifikasi pengingat pada e-RM",
    actionInstitutionalize:
      "membakukan verifikasi kelengkapan e-RM sebelum status pulang pasien ditutup serta pelaporan rutin angka KLPCM pada rapat Komite Medik dan Komite Mutu",
  },
  radiologi: {
    planStrategy:
      "pengendalian mutu dan ketepatan waktu tunggu ekspertise radiologi diagnostik disertai kalibrasi peralatan, reject analysis, dan proteksi radiasi sesuai Permenkes No. 24 Tahun 2020",
    doPrimary:
      "Radiografer dan Dokter Spesialis Radiologi memantau antrean ekspertise berbasis timestamp RIS/PACS dengan jalur prioritas kasus cito/IGD serta menjalankan perawatan preventif alat.",
    doTraining:
      "Melakukan penyegaran teknik eksposur untuk menekan pengulangan foto (reject analysis), proteksi radiasi, dan koordinasi cepat pembacaan cito bagi staf radiologi.",
    doControl:
      "Mengumpulkan data timestamp waktu tunggu ekspertise dan angka pengulangan foto pasca-implementasi untuk divalidasi pada aplikasi OPTIMUS.",
    studyLens:
      "analisis waktu tunggu ekspertise per modalitas (foto polos, USG, CT Scan), rasio pengulangan eksposur beserta penyebab teknisnya, serta hambatan pada jam sibuk",
    actionCorrective:
      "menata ulang penjadwalan baca ekspertise pada jam padat, mengkalibrasi modalitas yang memicu pengulangan foto, dan mempercepat eskalasi pembacaan cito",
    actionInstitutionalize:
      "membakukan SOP jalur cepat pembacaan cito, jadwal uji kesesuaian/kalibrasi alat berkala, dan audit reject analysis rutin di Instalasi Radiologi",
  },
  igd_emergency: {
    planStrategy:
      "penjaminan kecepatan response time IGD ≤ 5 menit dan ketepatan skrining triase 24 jam penuh disertai koordinasi bed management untuk mencegah kepadatan (crowding) sesuai Permenkes No. 47/2018",
    doPrimary:
      "Dokter dan perawat jaga triase terlatih (ATS/ESI) melakukan penilaian awal segera saat pasien tiba, menjaga kesiapan zona resusitasi, serta mempercepat transfer pasien ke rawat inap.",
    doTraining:
      "Melaksanakan penyegaran klasifikasi triase ATS/ESI, simulasi respon kegawatdaruratan zona merah, dan sosialisasi alur bed management bagi staf IGD dan admisi.",
    doControl:
      "Mengumpulkan data timestamp response time (jam tiba hingga dilayani) dan akurasi triase per shift pasca-implementasi untuk dicatat pada OPTIMUS.",
    studyLens:
      "evaluasi timestamp response time per shift dan zona triase, pemetaan jam puncak crowding, serta dampak lama boarding time terhadap kecepatan penanganan pasien baru",
    actionCorrective:
      "mengaktifkan tim cadangan saat lonjakan pasien IGD dan mengurai hambatan transfer tempat tidur bersama Kepala Ruang Rawat Inap dan Admisi",
    actionInstitutionalize:
      "membakukan sistem koordinasi bed management real-time lintas IGD–Admisi–Rawat Inap serta audit harian response time dalam SOP IGD",
  },
  gizi_pgrs: {
    planStrategy:
      "penjaminan ketepatan pemberian diet, ketepatan jam distribusi makanan, dan pengendalian sisa makanan pasien rawat inap sesuai Pedoman Pelayanan Gizi RS (PGRS)",
    doPrimary:
      "Ahli gizi dan pengolah makanan menerapkan verifikasi ganda label identitas/jenis diet dari pemorsian hingga penyajian disertai sinkronisasi perubahan diet ruangan secara real-time.",
    doTraining:
      "Melaksanakan pembinaan ketelitian pelabelan diet, standar cita rasa/suhu penyajian, dan edukasi gizi kepada tenaga pengolah makanan, pramusaji, serta perawat ruangan.",
    doControl:
      "Mengumpulkan data audit ketepatan diet, jam distribusi makanan, dan pengukuran sisa makanan pasien pasca-implementasi untuk direkap pada OPTIMUS.",
    studyLens:
      "analisis angka ketidaksesuaian diet, ketepatan jam distribusi antar ruangan, serta persentase sisa makanan berdasarkan siklus menu dan kondisi klinis pasien",
    actionCorrective:
      "menyesuaikan variasi menu/suhu penyajian berdasarkan uji organoleptik dan mengintensifkan konseling gizi bagi pasien dengan asupan rendah",
    actionInstitutionalize:
      "membakukan prosedur verifikasi ganda label diet sebelum distribusi serta evaluasi siklus menu rutin dalam SOP Instalasi Gizi",
  },
  laboratorium_umum: {
    planStrategy:
      "pengendalian mutu menyeluruh tahap pra-analitik, analitik, dan pasca-analitik laboratorium klinik sesuai Permenkes No. 43 Tahun 2013 guna menjaga akurasi dan ketepatan waktu tunggu hasil",
    doPrimary:
      "Analis menjalankan Pemantapan Mutu Internal (PMI) harian sebelum pelayanan, memverifikasi identitas dan kualitas spesimen saat penerimaan, serta mengawal waktu tunggu pada LIS.",
    doTraining:
      "Menyelenggarakan sosialisasi prosedur pengambilan dan pengiriman spesimen yang benar kepada perawat unit pengirim serta penyegaran PMI bagi analis laboratorium.",
    doControl:
      "Mengumpulkan data kinerja PMI harian, angka penolakan spesimen pra-analitik, dan timestamp waktu tunggu hasil pasca-implementasi untuk diinputkan di OPTIMUS.",
    studyLens:
      "evaluasi kinerja PMI/PME, angka penolakan/pengulangan spesimen pra-analitik per unit pengirim, serta penyebab keterlambatan hasil pemeriksaan rutin maupun cito",
    actionCorrective:
      "memberikan umpan balik langsung ke ruangan dengan kesalahan spesimen tertinggi, mengamankan stok reagensia, dan menindaklanjuti kendala kalibrasi alat bersama IPSRS",
    actionInstitutionalize:
      "membakukan audit ketepatan pengambilan spesimen lintas unit dan jadwal pemeliharaan preventif alat sebagai SOP kendali mutu rutin Instalasi Laboratorium",
  },
};

function buildRichPdsa(
  ctx: GrafikAnalysisInput,
  stats: GrafikRealtimeStats,
  spec: IndicatorDomainSpec,
): GrafikPdsa {
  const title = ctx.profile.indicator_title || "Indikator Mutu";
  const periodLabel = ctx.periodMeta.longPeriodName;
  const picLabel =
    (ctx.profile.person_responsible || "").trim() &&
    (ctx.profile.person_responsible || "").trim() !== "—"
      ? ctx.profile.person_responsible.trim()
      : spec.picPrimary;

  const detail: DomainPdsaDetail = DOMAIN_PDSA_PROFILES[spec.key] || {
    planStrategy: `penguatan kepatuhan pelaksanaan SOP, validasi kelengkapan pencatatan numerator dan denominator secara tepat waktu, serta supervisi melekat oleh kepala unit dan ${picLabel}`,
    doPrimary: `Kepala unit bersama ${picLabel} melaksanakan penerapan instruksi kerja terstandar di seluruh shift dan melakukan pendampingan teknis langsung di titik pelayanan.`,
    doTraining: `Menyelenggarakan sosialisasi ulang SOP, penyegaran pemahaman definisi operasional indikator, dan coaching lapangan bagi seluruh petugas pelaksana dan PIC Data unit.`,
    doControl: `Mengumpulkan dan memvalidasi data pencatatan harian numerator dan denominator pasca-implementasi pada aplikasi OPTIMUS paling lambat tanggal 5 setiap bulan.`,
    studyLens: `kesenjangan capaian antar bulan/unit, akurasi pencatatan numerator-denominator, serta penelusuran akar hambatan operasional terkait ${spec.fluctuationCause}`,
    actionCorrective: `melakukan pembinaan personal, penyesuaian alur kerja di titik hambatan, serta audit tambahan pada unit dengan capaian belum memenuhi target`,
    actionInstitutionalize: `menetapkan langkah perbaikan yang efektif ke dalam SOP/daftar tilik pengawasan rutin unit serta agenda evaluasi berkala Rapat Koordinasi Komite Mutu`,
  };

  const focusUnit = getFocusUnitPhrase(stats, "seluruh unit layanan terkait");
  const weakMonthPhrase = getWeakMonthPhrase(stats, ctx.isReverse);
  const measuredMonthsText =
    stats.measuredCells.length > 0
      ? stats.measuredCells
          .map((c) => `${c.shortName} ${formatIdDecimal(c.capaian ?? 0)}%`)
          .join(", ")
      : "";
  const sampleDetail = stats.hasNumeratorDenominator
    ? `${formatIdInteger(stats.numeratorTotal)} dari ${formatIdInteger(stats.denominatorTotal)} observasi/kasus`
    : `${formatIdInteger(stats.inputCount)} laporan unit`;
  const missingMonthsText =
    stats.unmeasuredCells.length > 0 && ctx.periodMeta.months.length > 1
      ? stats.unmeasuredCells.map((c) => c.monthName).join(", ")
      : "";

  // =========================================================================
  // 1. PLAN (Perencanaan) — 5 canonical points matching user reference
  //    Identifikasi Masalah | Pengumpulan Data | Analisis Data |
  //    Penetapan Tujuan | Perencanaan Tindakan
  // =========================================================================
  let planPoints: string[];
  if (!ctx.hasData) {
    planPoints = [
      `Identifikasi Masalah: Belum tersedianya data observasi indikator "${title}" pada ${periodLabel} sehingga kepatuhan terhadap standar (${ctx.opTargetText}) belum dapat dipetakan secara real-time.`,
      `Pengumpulan Data: Menyiapkan instrumen pencatatan harian numerator dan denominator pada aplikasi OPTIMUS oleh ${picLabel} bersama seluruh PIC Data unit terkait.`,
      `Analisis Data: Memetakan potensi hambatan awal pelaporan dan titik risiko ketidakpatuhan yang berkaitan dengan ${spec.fluctuationCause}.`,
      `Penetapan Tujuan: Memastikan 100% kelengkapan input data baseline periode berjalan serta mencapai standar target ${ctx.opTargetText} mengacu pada ${spec.standardRef}.`,
      `Perencanaan Tindakan: Melaksanakan ${detail.planStrategy} pada ${focusUnit}.`,
    ];
  } else if (ctx.status === "Tercapai") {
    planPoints = [
      `Identifikasi Masalah: Capaian indikator "${title}" pada ${periodLabel} telah memenuhi standar (${stats.avgCapText}% vs target ${ctx.opTargetText}), namun tetap perlu pencegahan regresi${stats.laggingUnits.length > 0 ? ` khususnya pada ${formatUnitList(stats.laggingUnits, true)}` : weakMonthPhrase ? ` ${weakMonthPhrase}` : ""}.`,
      `Pengumpulan Data: Data real-time tercatat sebesar ${stats.avgCapText}% (${sampleDetail}) dari rincian bulanan ${measuredMonthsText}${missingMonthsText ? `; bulan ${missingMonthsText} belum terinput` : ""}.`,
      `Analisis Data: Kinerja positif didukung oleh ${spec.successDriver}, sementara potensi fluktuasi tetap diwaspadai terkait ${spec.fluctuationCause}.`,
      `Penetapan Tujuan: Mempertahankan stabilitas capaian tetap berada pada zona hijau (${ctx.opTargetText}) di seluruh unit dan bulan pengamatan pada siklus evaluasi berikutnya sesuai ${spec.standardRef}.`,
      `Perencanaan Tindakan: Melanjutkan dan memperkuat ${detail.planStrategy} pada ${focusUnit}.`,
    ];
  } else if (ctx.status === "Mendekati Target") {
    planPoints = [
      `Identifikasi Masalah: Capaian indikator "${title}" pada ${periodLabel} masih mendekati target (${stats.avgCapText}%), terdapat selisih ${stats.gapText}% ${ctx.isReverse ? "di atas ambang batas" : "di bawah"} standar ${ctx.opTargetText}.`,
      `Pengumpulan Data: Data real-time terhimpun sebesar ${stats.avgCapText}% (${sampleDetail}) dengan rincian ${measuredMonthsText}${missingMonthsText ? `; bulan ${missingMonthsText} belum terinput` : ""}.`,
      `Analisis Data: Kesenjangan dan fluktuasi pada ${focusUnit}${weakMonthPhrase ? ` (${weakMonthPhrase})` : ""} dipicu oleh ${spec.fluctuationCause}.`,
      `Penetapan Tujuan: Menutup gap sebesar ${stats.gapText}% agar capaian memenuhi target penuh ${ctx.opTargetText} pada siklus evaluasi berikutnya sesuai ${spec.standardRef}.`,
      `Perencanaan Tindakan: Menjalankan intervensi terarah berupa ${detail.planStrategy} dengan prioritas pada ${focusUnit}.`,
    ];
  } else {
    planPoints = [
      `Identifikasi Masalah: Capaian indikator "${title}" pada ${periodLabel} masih belum tercapai (${stats.avgCapText}%), terpaut gap sebesar ${stats.gapText}% ${ctx.isReverse ? "melebihi ambang batas" : "di bawah"} target standar ${ctx.opTargetText}.`,
      `Pengumpulan Data: Data real-time tercatat sebesar ${stats.avgCapText}% (${sampleDetail}) dengan rincian ${measuredMonthsText}${missingMonthsText ? `; bulan ${missingMonthsText} belum terinput` : ""}.`,
      `Analisis Data: Rendahnya capaian pada ${focusUnit}${weakMonthPhrase ? ` (${weakMonthPhrase})` : ""} disebabkan oleh ${spec.fluctuationCause}.`,
      `Penetapan Tujuan: Memulihkan kinerja dan menutup kesenjangan ${stats.gapText}% hingga mencapai standar target ${ctx.opTargetText} secara terukur mulai bulan berikutnya sesuai ${spec.standardRef}.`,
      `Perencanaan Tindakan: Menerapkan langkah percepatan perbaikan melalui ${detail.planStrategy} yang dikoordinasikan oleh ${picLabel} bersama Komite Mutu.`,
    ];
  }

  // =========================================================================
  // 2. DO (Pelaksanaan) — 3 canonical points matching user reference
  //    Pelaksanaan Rencana | Pelatihan dan Sosialisasi | Pengumpulan Data
  // =========================================================================
  const doPoints: string[] = [
    `Pelaksanaan Rencana: ${detail.doPrimary}${stats.laggingUnits.length > 0 ? ` Intensitas supervisi diprioritaskan pada ${formatUnitList(stats.laggingUnits, true)}.` : ""}`,
    `Pelatihan dan Sosialisasi: ${detail.doTraining}`,
    `Pengumpulan Data: ${detail.doControl} Validasi kelengkapan input dikoordinasikan oleh ${picLabel} paling lambat tanggal 5 setiap bulan.`,
  ];

  // =========================================================================
  // 3. STUDY (Evaluasi) — 3 canonical points matching user reference
  //    Evaluasi Hasil | Analisis Mendalam | Identifikasi Kesenjangan
  // =========================================================================
  let studyPoints: string[];
  if (!ctx.hasData) {
    studyPoints = [
      `Evaluasi Hasil: Data observasi periode ${periodLabel} belum terinput sehingga perubahan dan capaian kuantitatif belum dapat dihitung; evaluasi langsung dilakukan segera setelah data baseline masuk.`,
      `Analisis Mendalam: Memfokuskan penelaahan pada ${detail.studyLens} untuk memetakan faktor operasional yang paling berpengaruh terhadap mutu layanan.`,
      `Identifikasi Kesenjangan: Membandingkan hasil awal yang terkumpul terhadap target standar ${ctx.opTargetText} guna mendeteksi dini unit maupun bulan dengan risiko deviasi akibat ${spec.fluctuationCause}.`,
    ];
  } else {
    const unitContrastClause =
      stats.compliantUnits.length > 0 && stats.laggingUnits.length > 0
        ? ` Unit ${formatUnitList(stats.compliantUnits)} telah memenuhi standar, sedangkan ${formatUnitList(stats.laggingUnits, true)} masih mengalami deviasi.`
        : stats.laggingUnits.length > 0
          ? ` Unit pelapor (${formatUnitList(stats.laggingUnits, true)}) seluruhnya masih menunjukkan deviasi terhadap baku mutu.`
          : stats.compliantUnits.length > 0
            ? ` Seluruh unit pelapor (${formatUnitList(stats.compliantUnits)}) menunjukkan kinerja terkendali berkat ${spec.successDriver}.`
            : "";

    let gapDetail = "";
    if (ctx.status === "Tercapai") {
      if (stats.laggingUnits.length > 0 || stats.unmetMonths.length > 0) {
        gapDetail = `Secara akumulasi target ${ctx.opTargetText} telah terlampaui (surplus ${stats.gapText}%), namun masih ditemukan titik deviasi parsial${stats.laggingUnits.length > 0 ? ` pada unit ${formatUnitList(stats.laggingUnits, true)}` : ""}${stats.worstCell && stats.worstCell.colorStatus !== "green" ? ` dan bulan ${stats.worstCell.monthName} (${formatIdDecimal(stats.worstCell.capaian ?? 0)}%)` : ""} yang dipengaruhi oleh ${spec.fluctuationCause}.`;
      } else {
        gapDetail = `Tidak terdapat kesenjangan negatif terhadap target ${ctx.opTargetText} (margin positif ${stats.gapText}%)${missingMonthsText ? `, namun data bulan ${missingMonthsText} masih perlu dilengkapi agar evaluasi periode utuh` : ", sehingga fokus utama menjaga konsistensi agar tidak terjadi penurunan akibat dinamika beban pelayanan"}.`;
      }
    } else {
      gapDetail = `Terdapat kesenjangan sebesar ${stats.gapText}% ${ctx.isReverse ? "di atas ambang batas" : "di bawah"} target standar ${ctx.opTargetText}${stats.worstCell ? ` dengan titik terlemah pada bulan ${stats.worstCell.monthName} (${formatIdDecimal(stats.worstCell.capaian ?? 0)}%)` : ""}${stats.laggingUnits.length > 0 ? ` terutama di ${formatUnitList(stats.laggingUnits, true)}` : ""}, yang dipicu oleh ${spec.fluctuationCause}.${missingMonthsText ? ` Data bulan ${missingMonthsText} juga perlu segera dilengkapi.` : ""}`;
    }

    studyPoints = [
      `Evaluasi Hasil: Pada ${periodLabel}, akumulasi capaian tercatat ${stats.avgCapText}% (${sampleDetail}) dengan status ${ctx.status} terhadap target ${ctx.opTargetText}; ${stats.trendText}.`,
      `Analisis Mendalam: Penelaahan difokuskan pada ${detail.studyLens}.${unitContrastClause}`,
      `Identifikasi Kesenjangan: ${gapDetail}`,
    ];
  }

  // =========================================================================
  // 4. ACTION (Tindak Lanjut) — 3 canonical points matching user reference
  //    Tindakan Korektif | Standarisasi Perbaikan | Perencanaan Siklus Berikutnya
  // =========================================================================
  let actionPoints: string[];
  if (!ctx.hasData) {
    actionPoints = [
      `Tindakan Korektif: Menertibkan kewajiban penginputan data indikator "${title}" pada OPTIMUS paling lambat tanggal 5 bulan berikutnya dan melakukan pendampingan teknis bagi PIC unit yang terkendala.`,
      `Standarisasi Perbaikan: Setelah data siklus pertama tervalidasi dan memenuhi target, ${detail.actionInstitutionalize}.`,
      `Perencanaan Siklus Berikutnya: Menjadwalkan review baseline pertama bersama ${picLabel} dan Komite Mutu untuk menyusun target perbaikan spesifik pada siklus PDSA selanjutnya.`,
    ];
  } else if (ctx.status === "Tercapai") {
    actionPoints = [
      `Tindakan Korektif: Apabila ditemukan penurunan sesaat${stats.laggingUnits.length > 0 ? ` seperti pada ${formatUnitList(stats.laggingUnits, true)}` : ""}, segera menerapkan koreksi cepat berupa ${detail.actionCorrective}.`,
      `Standarisasi Perbaikan: Karena capaian (${stats.avgCapText}%) telah memenuhi ${ctx.opTargetText}, mengadopsi praktik terbaik dan ${detail.actionInstitutionalize} untuk direplikasi ke seluruh unit.`,
      `Perencanaan Siklus Berikutnya: Menjadwalkan monitoring berkala pada awal periode mendatang bersama ${picLabel} dan Komite Mutu guna menjaga keberlanjutan mutu serta meningkatkan konsistensi di seluruh shift.`,
    ];
  } else if (ctx.status === "Mendekati Target") {
    actionPoints = [
      `Tindakan Korektif: Mengembangkan strategi tambahan untuk menutup selisih ${stats.gapText}% pada ${focusUnit} dengan ${detail.actionCorrective}.`,
      `Standarisasi Perbaikan: Mempertahankan langkah yang sudah efektif sekaligus ${detail.actionInstitutionalize} agar kepatuhan seragam di seluruh unit pelaksana.`,
      `Perencanaan Siklus Berikutnya: Merencanakan siklus PDSA lanjutan pada awal periode berikutnya dengan verifikasi capaian bulanan oleh ${picLabel} dan Komite Mutu hingga menembus target ${ctx.opTargetText}.`,
    ];
  } else {
    actionPoints = [
      `Tindakan Korektif: Melakukan eskalasi analisis akar masalah (RCA) kepada Komite Mutu dan Manajemen RS untuk mengatasi gap ${stats.gapText}% pada ${focusUnit} disertai ${detail.actionCorrective}.`,
      `Standarisasi Perbaikan: Memperbaiki alur kerja dan ${detail.actionInstitutionalize} sebagai standar pengendalian mutu wajib pasca-koreksi.`,
      `Perencanaan Siklus Berikutnya: Menjalankan siklus PDSA percepatan dengan evaluasi dua mingguan oleh ${picLabel}, Kepala Unit, dan Komite Mutu hingga capaian pulih memenuhi standar ${ctx.opTargetText}.`,
    ];
  }

  return {
    plan: planPoints.join("\n"),
    do: doPoints.join("\n"),
    study: studyPoints.join("\n"),
    action: actionPoints.join("\n"),
    planPoints,
    doPoints,
    studyPoints,
    actionPoints,
  };
}

export function generateGrafikAnalysis(
  ctx: GrafikAnalysisInput,
): GrafikAnalysisOutput {
  const stats = extractRealtimeStats(ctx);
  const spec = resolveIndicatorDomainSpec(ctx.profile);
  const nextEvalWindow =
    ctx.periodMeta.shortPeriod === "Bulanan"
      ? "Bulan berikutnya (maks. tanggal 5)"
      : `Awal periode ${ctx.periodMeta.shortPeriod} berikutnya`;

  const analisa = buildAnalisaNarrative(ctx, stats, spec);
  const rekomendasiList = spec.rekomendasi(ctx, stats);
  const rtlItems = spec.rtl(ctx, stats, nextEvalWindow);
  const pdsa = buildRichPdsa(ctx, stats, spec);

  return {
    analisa,
    rekomendasiList,
    rtlItems,
    pdsa,
  };
}
