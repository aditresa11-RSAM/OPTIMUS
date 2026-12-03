export const INDONESIAN_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export const INDONESIAN_MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

/**
 * Removes trailing parenthetical count suffixes like "(11 Indikator Wajib)"
 * from guided unit header titles.
 */
export function stripIndicatorCountSuffix(title: string): string {
  return (title || "").replace(/\s*\(\s*\d+\s+indikator[^)]*\)\s*$/i, "").trim();
}

export interface IsoDateParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export function parseIsoDateParts(isoDate?: string): IsoDateParts {
  if (isoDate && /^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    const [y, m, d] = isoDate.split("-").map(Number);
    if (y >= 1900 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return { year: y, month: m, day: d };
    }
  }
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export interface CalendarCell {
  isoDate: string;
  year: number;
  month: number;
  day: number;
  isCurrentMonth: boolean;
}

/**
 * Generates a 42-cell (6 weeks × 7 days, Monday-first) calendar grid for a given year & month (1..12).
 */
export function buildCalendarDaysGrid(year: number, month: number): CalendarCell[] {
  const safeYear = Math.min(2100, Math.max(1900, Math.floor(year)));
  const safeMonth = Math.min(12, Math.max(1, Math.floor(month)));
  const firstOfMonth = new Date(safeYear, safeMonth - 1, 1);
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInCurrentMonth = new Date(safeYear, safeMonth, 0).getDate();

  const prevMonthYear = safeMonth === 1 ? safeYear - 1 : safeYear;
  const prevMonth = safeMonth === 1 ? 12 : safeMonth - 1;
  const daysInPrevMonth = new Date(prevMonthYear, prevMonth, 0).getDate();

  const nextMonthYear = safeMonth === 12 ? safeYear + 1 : safeYear;
  const nextMonth = safeMonth === 12 ? 1 : safeMonth + 1;

  const cells: CalendarCell[] = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    cells.push({
      isoDate: buildIsoDate(prevMonthYear, prevMonth, day),
      year: prevMonthYear,
      month: prevMonth,
      day,
      isCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInCurrentMonth; day++) {
    cells.push({
      isoDate: buildIsoDate(safeYear, safeMonth, day),
      year: safeYear,
      month: safeMonth,
      day,
      isCurrentMonth: true,
    });
  }

  let nextDay = 1;
  while (cells.length < 42) {
    cells.push({
      isoDate: buildIsoDate(nextMonthYear, nextMonth, nextDay),
      year: nextMonthYear,
      month: nextMonth,
      day: nextDay,
      isCurrentMonth: false,
    });
    nextDay++;
  }

  return cells;
}

/**
 * Generates a descending list of years from maxYear down to minYear for fast year selection.
 */
export function buildYearRange(minYear = 1920, maxYear = 2035): number[] {
  const years: number[] = [];
  for (let y = maxYear; y >= minYear; y--) {
    years.push(y);
  }
  return years;
}

/**
 * Builds a valid YYYY-MM-DD date string, clamping day to the last day of the target month.
 */
export function buildIsoDate(year: number, month: number, day: number): string {
  const safeMonth = Math.min(12, Math.max(1, Math.floor(month)));
  const safeYear = Math.min(2100, Math.max(1900, Math.floor(year)));
  const maxDay = new Date(safeYear, safeMonth, 0).getDate();
  const safeDay = Math.min(maxDay, Math.max(1, Math.floor(day)));

  const mm = String(safeMonth).padStart(2, "0");
  const dd = String(safeDay).padStart(2, "0");
  return `${safeYear}-${mm}-${dd}`;
}

export function formatIndonesianMonthYear(isoDate?: string): string {
  const { year, month } = parseIsoDateParts(isoDate);
  return `${INDONESIAN_MONTHS[month - 1]} ${year}`;
}

export function formatIndonesianMonthShortYear(isoDate?: string): string {
  const { year, month } = parseIsoDateParts(isoDate);
  return `${INDONESIAN_MONTHS_SHORT[month - 1]} ${year}`;
}

export function summarizeSavedMonthsBadge(
  months: Array<{ ym: string; sampleDate: string }>,
): string {
  if (!months || months.length === 0) return "";
  if (months.length === 1) {
    return formatIndonesianMonthShortYear(months[0].sampleDate);
  }
  const first = formatIndonesianMonthShortYear(months[0].sampleDate);
  const last = formatIndonesianMonthShortYear(months[months.length - 1].sampleDate);
  return `${first}–${last} (${months.length} bln)`;
}

export function formatIndonesianDate(isoDate?: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "-";
  const { year, month, day } = parseIsoDateParts(isoDate);
  return `${day} ${INDONESIAN_MONTHS_SHORT[month - 1]} ${year}`;
}

export function parseSavedNotes(notes: unknown): Record<string, any> {
  if (!notes) return {};
  if (typeof notes === "object") return notes as Record<string, any>;
  if (typeof notes === "string") {
    try {
      const parsed = JSON.parse(notes);
      return parsed && typeof parsed === "object" ? parsed : { keterangan: notes };
    } catch {
      return { keterangan: notes };
    }
  }
  return {};
}

export function matchUnitAndMonth(
  entryUnit: string | undefined,
  entryDate: string | undefined,
  targetUnitName: string,
  targetMonthPrefix: string,
): boolean {
  const u = (entryUnit || "").trim().toLowerCase();
  const t = targetUnitName.trim().toLowerCase();
  if (!u || !t) return false;
  const unitMatches = u === t || u.startsWith(`${t} -`);
  if (!unitMatches) return false;
  return (entryDate || "").startsWith(targetMonthPrefix);
}

export function countSavedDetailRows(details: Record<string, any>): number {
  const arrayKeys = [
    "visite_details",
    "jatuh_details",
    "identifikasi_details",
    "waktu_tunggu_details",
    "racikan_waktu_tunggu_details",
    "high_alert_details",
    "kekosongan_obat_details",
    "sbar_details",
    "penundaan_operasi_details",
    "surgical_safety_details",
    "pembatalan_operasi_details",
    "penyediaan_darah_details",
    "imd_bayi_details",
    "kematian_ibu_bayi_details",
    "pengkajian_nyeri_details",
    "emergency_respon_time_details",
    "sc_emergency_details",
    "komplikasi_persalinan_details",
    "hasil_kritis_lab_details",
    "sampel_lab_pelabelan_details",
    "kunjungan_keluarga_details",
    "sarana_sanitasi_details",
    "pengangkutan_limbah_details",
    "penyediaan_alat_steril_details",
    "penyediaan_linen_details",
    "ketersediaan_air_details",
    "clinical_pathway_details",
    "verifikasi_telepon_details",
    "ya_tidak_details",
  ];

  for (const key of arrayKeys) {
    if (Array.isArray(details[key]) && details[key].length > 0) {
      return details[key].length;
    }
  }

  if (details.rekam_medis_details && typeof details.rekam_medis_details === "object") {
    const rm = details.rekam_medis_details;
    return (
      (Array.isArray(rm.kelengkapan_24jam) ? rm.kelengkapan_24jam.length : 0) +
      (Array.isArray(rm.review_rekam_medis) ? rm.review_rekam_medis.length : 0) +
      (Array.isArray(rm.review_ringkasan_pulang) ? rm.review_ringkasan_pulang.length : 0)
    );
  }

  if (details.radiologi_details && typeof details.radiologi_details === "object") {
    const rad = details.radiologi_details;
    return (
      (Array.isArray(rad.thorax_waktu_tunggu) ? rad.thorax_waktu_tunggu.length : 0) +
      (Array.isArray(rad.tindakan_ekspertisi) ? rad.tindakan_ekspertisi.length : 0) +
      (Array.isArray(rad.reject_analisis) ? rad.reject_analisis.length : 0)
    );
  }

  if (details.prognas_details && typeof details.prognas_details === "object") {
    return 1;
  }

  return 0;
}

/**
 * Splits checklist items into two vertical columns so numbers flow top-to-bottom
 * in column 1 (1, 2, 3...) before continuing in column 2 (4, 5, 6...).
 */
export function splitChecklistIntoColumns<T>(items: T[]): [T[], T[]] {
  const midpoint = Math.ceil(items.length / 2);
  return [items.slice(0, midpoint), items.slice(midpoint)];
}

const ROOM_NAME_ALIAS_MAP: Record<string, string> = {
  khodijah: "Ranap Khadijah",
  khadijah: "Ranap Khadijah",
  "ranap khodijah": "Ranap Khadijah",
  "ranap khadijah": "Ranap Khadijah",
  "ranap bidan": "Ranap Khadijah",
  bidan: "Ranap Khadijah",
  "unit ranap bidan": "Ranap Khadijah",
  anak: "Ranap Aisyah Anak",
  "aisyah anak": "Ranap Aisyah Anak",
  "ranap anak": "Ranap Aisyah Anak",
  "ranap aisyah anak": "Ranap Aisyah Anak",
  aisyah: "Ranap Aisyah Bedah",
  "aisyah bedah": "Ranap Aisyah Bedah",
  "ranap aisyah": "Ranap Aisyah Bedah",
  "ranap aisyah bedah": "Ranap Aisyah Bedah",
  fatimah: "Ranap Fatimah",
  "ranap fatimah": "Ranap Fatimah",
  usman: "Ranap Usman",
  "ranap usman": "Ranap Usman",
  lab: "Laboratorium",
  laborat: "Laboratorium",
  laboratorium: "Laboratorium",
  hcu: "ICU",
  icu: "ICU",
  ibs: "IBS",
  ok: "IBS",
  "ibs / ok": "IBS",
  "ibs / kamar operasi": "IBS",
  "kamar operasi": "IBS",
  "poli bedah": "Rawat Jalan",
  "poli gigi": "Rawat Jalan",
  gigi: "Rawat Jalan",
  rajal: "Rawat Jalan",
  "rawat jalan": "Rawat Jalan",
  vk: "Emergency Kebidanan",
  "vk / kebidanan": "Emergency Kebidanan",
  ek: "Emergency Kebidanan",
  "emergency kebidanan": "Emergency Kebidanan",
  igd: "IGD",
  ugd: "IGD",
  radiologi: "Radiologi",
  rad: "Radiologi",
  farmasi: "Farmasi",
  apotek: "Farmasi",
  cssd: "Laundry / CSSD",
  laundry: "Laundry / CSSD",
  "laundry / cssd": "Laundry / CSSD",
  "cssd / laundry": "Laundry / CSSD",
  keamanan: "Keamanan",
  satpam: "Keamanan",
  kesling: "Kebersihan / Kesling",
  kebersihan: "Kebersihan / Kesling",
  "kebersihan / kesling": "Kebersihan / Kesling",
  ponek: "PONEK",
  ipsrs: "IPSRS",
  "rekam medis": "Rekam Medis",
  rm: "Rekam Medis",
  prognas: "Prognas",
};

/**
 * Normalizes legacy/Excel room abbreviations (e.g. "KHODIJAH", "ANAK", "AISYAH",
 * "FATIMAH", "USMAN", "LAB", "HCU", "POLI BEDAH") into standard OPTIMUS room names.
 */
export function normalizeStandardRoomName(
  rawName: string | undefined | null,
  validRooms: string[] = [],
): string {
  const trimmed = String(rawName || "").trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase().replace(/\s+/g, " ");

  const exactMatch = validRooms.find((r) => r.trim().toLowerCase() === lower);
  if (exactMatch) return exactMatch;

  let mapped = ROOM_NAME_ALIAS_MAP[lower];
  if (!mapped && lower.startsWith("poli ")) {
    mapped = "Rawat Jalan";
  }

  if (mapped) {
    const validMapped = validRooms.find(
      (r) => r.trim().toLowerCase() === mapped.toLowerCase(),
    );
    return validMapped || mapped;
  }

  return trimmed;
}

const LINEN_TYPE_ALIAS_MAP: Record<string, string> = {
  seprei: "Seprai",
  seprai: "Seprai",
  sprei: "Seprai",
  "baju operasi": "Baju Operasi",
  "celana operasi": "Celana Operasi",
  "jubah operasi": "Jubah Operasi",
  "sarung bantal": "Sarung Bantal",
  duk: "Duk",
  hijab: "Hijab",
  selimut: "Selimut",
  "jas lab": "Jas Lab",
  "topi operasi": "Topi Operasi",
  "stik laken": "Stik Laken",
  "baju pasien": "Baju Pasien",
  perlak: "Perlak",
  handuk: "Handuk",
};

/**
 * Normalizes linen type labels to Title Case and converts "SEPREI" -> "Seprai".
 */
export function normalizeStandardLinenType(
  rawType: string | undefined | null,
): string {
  const trimmed = String(rawType || "").trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase().replace(/\s+/g, " ");
  if (LINEN_TYPE_ALIAS_MAP[lower]) {
    return LINEN_TYPE_ALIAS_MAP[lower];
  }

  return lower.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export type IdentifikasiElemenKey =
  | "elemen_1"
  | "elemen_2"
  | "elemen_3"
  | "elemen_4"
  | "elemen_5";

export const IDENTIFIKASI_ELEMEN_LIST: Array<{
  key: IdentifikasiElemenKey;
  num: 1 | 2 | 3 | 4 | 5;
  description: string;
}> = [
  {
    key: "elemen_1",
    num: 1,
    description:
      "Penanda identitas seperti : nama lengkap dan tanggal lahir, No RM (minimal 2 identitas)",
  },
  {
    key: "elemen_2",
    num: 2,
    description:
      "Pemberian obat, pemberian cairan intravena, pemberian darah dan produk darah, radiotherapy dan nutrisi",
  },
  {
    key: "elemen_3",
    num: 3,
    description:
      "Prosedur tindakan : Tindakan operasi atau Tindakan invasive lainnya sesuai kebijakan yang ditetapkan RS",
  },
  {
    key: "elemen_4",
    num: 4,
    description:
      "Prosedur diagnostic : pengambilan sampel, fungsi lumbal endoskopi, kateterisasi jantung, pemeriksaan radiologi, dan lain-lain",
  },
  {
    key: "elemen_5",
    num: 5,
    description:
      "Kondisi tertentu : pasien tidak dapat berkomunikasi (dengan ventilator), pasien bayi, pasien tidak sadar, bayi kembar.",
  },
];

const IDENTIFIKASI_DEFAULT_STAFF_BY_UNIT: Record<string, string[]> = {
  "ranap khadijah": [
    "Bdn. Kurnia Afriyanti, S.ST",
    "Nesvia Viscarena, A.Md.Keb",
    "Rickha ilnia, AM.Keb.",
    "Yulianah, A.Md.Keb",
    "Neni Nuraeni, A.Md.Keb",
    "Rini Sekarwati, A.Md.Keb.",
    "Imut Siti Nurmutia, A.Md.Keb",
    "Isu Restiyani, A.Md.Keb",
    "Sarah Insan, A.Md.Keb.",
    "Ira Andriyani, AMd.Keb",
  ],
  "emergency kebidanan": [
    "Imut Siti Nurmutia, S.Keb.,Bdn",
    "Rini Sekarwati, A.M.Keb",
    "Neni Nuraeni, A.M. Keb",
    "Isu Restiani, A.M.Keb",
  ],
  icu: [
    "Ria Meliani AMd.Kep",
    "Pandu Saparinda AMd.Kep",
    "Ari Andiyana Skep,Ners",
    "Yeni Nuraeni AMd.Kep",
    "Sulthan Ziyan M.S Skep,Ners",
  ],
};

export function getDefaultIdentifikasiStaffForUnit(unitName?: string | null): string[] {
  const key = String(unitName || "").trim().toLowerCase();
  return IDENTIFIKASI_DEFAULT_STAFF_BY_UNIT[key] || [];
}

/**
 * Extracts normalized 5-element boolean states (true / false / null if untouched)
 * from either new `elemen_1..5` fields or legacy `moments.moment_0` payloads.
 */
export function getIdentifikasiElements(row: any): Record<IdentifikasiElemenKey, boolean | null> {
  const hasExplicitElemen = IDENTIFIKASI_ELEMEN_LIST.some(
    (el) => typeof row?.[el.key] === "boolean",
  );
  if (hasExplicitElemen) {
    return {
      elemen_1: row.elemen_1 === true ? true : row.elemen_1 === false ? false : null,
      elemen_2: row.elemen_2 === true ? true : row.elemen_2 === false ? false : null,
      elemen_3: row.elemen_3 === true ? true : row.elemen_3 === false ? false : null,
      elemen_4: row.elemen_4 === true ? true : row.elemen_4 === false ? false : null,
      elemen_5: row.elemen_5 === true ? true : row.elemen_5 === false ? false : null,
    };
  }

  const m0 = row?.moments?.moment_0;
  if (m0?.aktif) {
    if (m0.patuh === true) {
      return {
        elemen_1: true,
        elemen_2: true,
        elemen_3: true,
        elemen_4: true,
        elemen_5: true,
      };
    }
    return {
      elemen_1: m0.tanya_nama === "Ya",
      elemen_2: m0.tanya_tgllahir === "Ya",
      elemen_3: m0.cara_verbal === "Ya",
      elemen_4: m0.cara_visual === "Ya",
      elemen_5: m0.patuh === true,
    };
  }

  const anyLegacyActive = Object.values(row?.moments || {}).some((m: any) => m?.aktif);
  if (anyLegacyActive) {
    const allPatuh = Object.values(row?.moments || {})
      .filter((m: any) => m?.aktif)
      .every((m: any) => m?.patuh === true);
    return {
      elemen_1: allPatuh,
      elemen_2: allPatuh,
      elemen_3: allPatuh,
      elemen_4: allPatuh,
      elemen_5: allPatuh,
    };
  }

  return {
    elemen_1: null,
    elemen_2: null,
    elemen_3: null,
    elemen_4: null,
    elemen_5: null,
  };
}

export function isIdentifikasiRowObserved(row: any): boolean {
  if (!String(row?.petugas || "").trim()) return false;
  const elems = getIdentifikasiElements(row);
  return IDENTIFIKASI_ELEMEN_LIST.some((el) => typeof elems[el.key] === "boolean");
}

export function isIdentifikasiRowCompliant(row: any): boolean {
  if (!isIdentifikasiRowObserved(row)) return false;
  const elems = getIdentifikasiElements(row);
  return IDENTIFIKASI_ELEMEN_LIST.every((el) => elems[el.key] === true);
}

/**
 * Synchronizes `elemen_1..5` and legacy `moments.moment_0` on an IdentifikasiData row
 * so both new and legacy consumers read consistent values.
 */
export function syncIdentifikasiRowElements<T extends Record<string, any>>(
  row: T,
  elemsOverride?: Record<IdentifikasiElemenKey, boolean | null>,
): T & Record<IdentifikasiElemenKey, boolean | null> {
  const elems = elemsOverride || getIdentifikasiElements(row);
  const isObserved = IDENTIFIKASI_ELEMEN_LIST.some((el) => typeof elems[el.key] === "boolean");
  const allPatuh = IDENTIFIKASI_ELEMEN_LIST.every((el) => elems[el.key] === true);
  const existingM0 = row?.moments?.moment_0 || {};

  return {
    ...row,
    elemen_1: elems.elemen_1,
    elemen_2: elems.elemen_2,
    elemen_3: elems.elemen_3,
    elemen_4: elems.elemen_4,
    elemen_5: elems.elemen_5,
    moments: {
      ...(row?.moments || {}),
      moment_0: {
        ...existingM0,
        aktif: isObserved,
        petugas: String(row?.petugas || ""),
        tanya_nama: elems.elemen_1 === true ? "Ya" : isObserved ? "Tidak" : null,
        tanya_tgllahir: elems.elemen_2 === true ? "Ya" : isObserved ? "Tidak" : null,
        cara_verbal: elems.elemen_3 === true ? "Ya" : isObserved ? "Tidak" : null,
        cara_visual: elems.elemen_4 === true ? "Ya" : isObserved ? "Tidak" : null,
        lokasi: String(row?.lokasi || existingM0.lokasi || ""),
        patuh: isObserved ? allPatuh : null,
      },
    },
  };
}

