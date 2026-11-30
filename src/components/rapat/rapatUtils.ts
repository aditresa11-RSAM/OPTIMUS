export type KategoriRapatMutu =
  | "Triwulan"
  | "Semester"
  | "Tahunan"
  | "Koordinasi Komite & Tim"
  | "Evaluasi PIC Data"
  | "Insidentil / IKP";

export interface RapatAttendeeItem {
  id: string;
  nama: string;
  unit: string;
}

export interface RapatKoordinasiRecord {
  id: string;
  kategoriRapat: KategoriRapatMutu;
  judulRapat: string;
  nomorSurat: string;
  klasifikasiSurat?: string;
  lampiranSurat: string;
  perihalSurat: string;
  tanggalSurat: string; // YYYY-MM-DD
  kepadaYth: string;
  tujuanTempat?: string;
  narasiUndangan: string;
  tanggalRapat: string; // YYYY-MM-DD
  tempatRapat: string;
  waktuRapat: string;
  acaraRapat?: string;
  pengundangJabatan: string;
  pengundangKota: string;
  pengundangNama: string;
  pengundangNip?: string;
  direkturJabatan: string;
  direkturKota: string;
  direkturNama: string;
  direkturNip: string;
  pimpinanPertemuanNama: string;
  pimpinanPertemuanNip?: string;
  notulisNama: string;
  notulisNip?: string;
  susunanAcara: string;
  notulenSebelumnya: string;
  pembahasanHalaman1: string;
  pembahasanHalaman2: string;
  rekomendasi: string;
  daftarUndangan?: RapatAttendeeItem[];
  pesertaHadir: RapatAttendeeItem[];
  dokumentasiFotos: string[];
  statusRtl: "Proses" | "Selesai";
  createdAt: string;
}

export interface FormattedAttendanceRow {
  no: number;
  nama: string;
  unit: string;
  zigZagSide: "left" | "right";
}

export const DEFAULT_DIREKTUR_NAME = "Dr. Deni Purnama, S.Kep., MKM., FISQua";
export const DEFAULT_DIREKTUR_NIP = "19801109 200312 1 002";

const HARI_INDONESIA = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

const BULAN_INDONESIA = [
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
];

/**
 * Formats an ISO YYYY-MM-DD string into "11 April 2026"
 */
export function formatIndonesianDateLong(isoDate: string): string {
  if (!isoDate || typeof isoDate !== "string") return "-";
  const clean = isoDate.trim().slice(0, 10);
  const parts = clean.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(monthIdx) ||
    !Number.isFinite(day) ||
    monthIdx < 0 ||
    monthIdx > 11
  ) {
    return isoDate;
  }
  return `${day} ${BULAN_INDONESIA[monthIdx]} ${year}`;
}

/**
 * Formats an ISO YYYY-MM-DD string into "Kamis, 02 Oktober 2025" matching Page 1 of the official PDF
 */
export function formatIndonesianDateComma(isoDate: string): string {
  if (!isoDate || typeof isoDate !== "string") return "-";
  const clean = isoDate.trim().slice(0, 10);
  const parts = clean.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(monthIdx) ||
    !Number.isFinite(day) ||
    monthIdx < 0 ||
    monthIdx > 11
  ) {
    return isoDate;
  }
  const dt = new Date(Date.UTC(year, monthIdx, day));
  const dayName = HARI_INDONESIA[dt.getUTCDay()] || "Senin";
  const dayPadded = String(day).padStart(2, "0");
  return `${dayName}, ${dayPadded} ${BULAN_INDONESIA[monthIdx]} ${year}`;
}

/**
 * Formats an ISO YYYY-MM-DD string into "02 / 10 / 2025" matching Page 12 of the official PDF
 */
export function formatSlashDate(isoDate: string): string {
  if (!isoDate || typeof isoDate !== "string") return "-";
  const clean = isoDate.trim().slice(0, 10);
  const parts = clean.split("-");
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  if (!y || !m || !d) return isoDate;
  return `${d.padStart(2, "0")} / ${m.padStart(2, "0")} / ${y}`;
}

/**
 * Splits a list into uniform page chunks (minimum 1 chunk when empty if desired by caller)
 */
export function chunkTableRows<T>(items: T[], perPage: number): T[][] {
  if (!Array.isArray(items) || items.length === 0) return [];
  const size = Math.max(1, perPage);
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export const DEFAULT_PESERTA_UNDANGAN_RSUD: RapatAttendeeItem[] = [
  { id: "und-1", unit: "Direktur RS", nama: DEFAULT_DIREKTUR_NAME },
  { id: "und-2", unit: "Ka. Sub Bag TU", nama: "Lisna Agustiyah, A.Md., S.KM" },
  { id: "und-3", unit: "Ka. Sie Yanmed", nama: "dr. Fety Lies Priyanti" },
  { id: "und-4", unit: "Ka. Sie Penunjang dan Mutu", nama: "Asep Andi Januanto, S.Kep., Ners" },
  { id: "und-5", unit: "Pengelola Yanmed", nama: "dr. M. Arifin Ramadhani" },
  { id: "und-6", unit: "Pengelola Pelayanan Keperawatan", nama: "Asep Wahyu, S.Kep., Ners" },
  { id: "und-7", unit: "Pengelola Casemix", nama: "dr. Nurul Iman" },
  { id: "und-8", unit: "Pengelola Kepegawaian", nama: "Agus Mulyana, A.M.Kep" },
  { id: "und-9", unit: "Pengelola Perencanaan, Pelaporan dan Hukum", nama: "Cucun Komalasari, S.KM., M.HKes" },
  { id: "und-10", unit: "Pengelola Penunjang", nama: "Elsa Ganjar Sari, S.Tr.Kes" },
  { id: "und-11", unit: "Pengelola Keuangan", nama: "Lati Nurlatifah, S.Tr.Gz., Dietsien" },
  { id: "und-12", unit: "Humas", nama: "Fitryani Intan Putri Utari, S.K.M" },
  { id: "und-13", unit: "Ketua Tim Peningkatan Mutu", nama: "Wiwin Kusmiati, S.ST" },
  { id: "und-14", unit: "Ketua Tim Keselamatan Pasien & PIC Data Mutu", nama: "Arip Sopana, S.Kep.Ners\nYulia Pratiwi, A.Md.Kep" },
  { id: "und-15", unit: "Ketua Tim Manajemen Risiko", nama: "Giandeno Arianda, S.K.M" },
  { id: "und-16", unit: "Sekretaris Tim Mutu", nama: "Diman Ruslan, A.Md.Farm\nAdi Tresa Purnama, A.M.Kep" },
  { id: "und-17", unit: "Ka. IGD", nama: "Peri Sugiri, A.Md.Kep" },
  { id: "und-18", unit: "Ka. Unit Rawat Jalan", nama: "Lelawati, A.M.KG" },
  { id: "und-19", unit: "Ka. Unit Farmasi", nama: "Apt. Zalfa Zainisa, S.Farm" },
  { id: "und-20", unit: "Ka. Unit Rekam Medik", nama: "Siti Hindun, A.Md.Kes" },
  { id: "und-21", unit: "Ka. Laboratorium", nama: "Elsa Ganjar Sari, S.Tr.Kes" },
  { id: "und-22", unit: "Ka. Unit Radiologi", nama: "Panji Pradea, A.Md.Rad" },
  { id: "und-23", unit: "Ka. HCU", nama: "Ria Meliani, A.Md.Kep" },
  { id: "und-24", unit: "Ka. IBS", nama: "Andri Mahpudin, S.Kep., Ners" },
  { id: "und-25", unit: "Ka. Unit CSSD/Laundry", nama: "Ratu Suci Afriliani, S.Kep., Ners" },
  { id: "und-26", unit: "Ka. Unit Kebidanan", nama: "Nina Marlina, S.ST" },
  { id: "und-27", unit: "Ka. Unit Ranap Dewasa", nama: "Rusbandi, S.Kep., Ners" },
  { id: "und-28", unit: "Ka. Unit Ranap Gabungan", nama: "Siti Hani Yunita Lia, A.M.Kep" },
  { id: "und-29", unit: "Ka. Unit Ranap Usman", nama: "Dini Putriati Utami, S.Kep., Ners" },
  { id: "und-30", unit: "Ka. Unit Gizi", nama: "Lati Nurlatifah, S.Tr.Gz., Dietsien" },
  { id: "und-31", unit: "Ka. IPSRS", nama: "Irman Fardian, S.Si" },
  { id: "und-32", unit: "Ka. Unit Kesling", nama: "Fitria Wulandari, AMKL" },
  { id: "und-33", unit: "Ka. Unit Ambulance", nama: "Mulyawan" },
  { id: "und-34", unit: "IPCN", nama: "Adi Tresa Purnama, A.M.Kep" },
  { id: "und-35", unit: "Prognas", nama: "Rany Nelvia Hermawati, A.M.Kep" },
  { id: "und-36", unit: "PIC IT", nama: "Giandeno Arianda, S.K.M" },
  { id: "und-37", unit: "Warois", nama: "Damimah Ratnasari, S.Pd.I" },
  { id: "und-38", unit: "Keamanan", nama: "Nano Suryono" },
];

/**
 * Formats an ISO YYYY-MM-DD string into "Rabu / 12 April 2026" matching the official PDF
 */
export function formatIndonesianDateWithDay(isoDate: string): string {
  if (!isoDate || typeof isoDate !== "string") return "-";
  const clean = isoDate.trim().slice(0, 10);
  const parts = clean.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(monthIdx) ||
    !Number.isFinite(day) ||
    monthIdx < 0 ||
    monthIdx > 11
  ) {
    return isoDate;
  }
  const dt = new Date(Date.UTC(year, monthIdx, day));
  const dayName = HARI_INDONESIA[dt.getUTCDay()] || "Senin";
  return `${dayName} / ${day} ${BULAN_INDONESIA[monthIdx]} ${year}`;
}

/**
 * Builds the 14-row (or more) attendance table matching Page 2 of the accreditation PDF,
 * with alternating left/right signature numbers (1 left, 2 right, 3 left, 4 right...).
 */
export function buildAttendanceRows(
  peserta: RapatAttendeeItem[],
  minRows = 14,
): FormattedAttendanceRow[] {
  const safeList = Array.isArray(peserta) ? peserta : [];
  const totalRows = Math.max(minRows, safeList.length);
  const rows: FormattedAttendanceRow[] = [];
  for (let i = 0; i < totalRows; i++) {
    const item = safeList[i];
    rows.push({
      no: i + 1,
      nama: item?.nama?.trim() || "",
      unit: item?.unit?.trim() || "",
      zigZagSide: i % 2 === 0 ? "left" : "right",
    });
  }
  return rows;
}

export const SEED_RAPAT_RECORDS: RapatKoordinasiRecord[] = [
  {
    id: "rapat-seed-1",
    kategoriRapat: "Koordinasi Komite & Tim",
    judulRapat: "Rapat Koordinasi Komite Mutu & Tim PPI",
    nomorSurat: "005/042/KM-PMKP/IV/2026",
    klasifikasiSurat: "Biasa",
    lampiranSurat: "1 berkas",
    perihalSurat: "Rapat Koordinasi Komite Mutu dan Tim PPI",
    tanggalSurat: "2026-04-11",
    kepadaYth: "Nama-nama terlampir",
    tujuanTempat: "Tempat",
    narasiUndangan:
      "Sehubungan akan dilaksanakannya rapat koordinasi berkala Komite Mutu Rumah Sakit dengan Tim PPI di lingkungan UOBK RSUD Al-Mulk, untuk itu kami mengundang untuk hadir dalam agenda rapat tersebut yang akan dilaksanakan pada:",
    tanggalRapat: "2026-04-12",
    tempatRapat: "Ruang pertemuan Gd Baru Lt. 2",
    waktuRapat: "11:00 WIB s/d selesai",
    acaraRapat: "Rapat Koordinasi Komite Mutu dan Tim PPI",
    pengundangJabatan: "Ketua Tim Mutu",
    pengundangKota: "UOBK RSUD Al-Mulk Kota Sukabumi",
    pengundangNama: "dr. Chrysman Andreria Hatulely",
    pengundangNip: "1993100820201211007",
    direkturJabatan: "DIREKTUR UOBK RSUD AL-MULK",
    direkturKota: "KOTA SUKABUMI",
    direkturNama: DEFAULT_DIREKTUR_NAME,
    direkturNip: DEFAULT_DIREKTUR_NIP,
    pimpinanPertemuanNama: "dr. Nurul Iman",
    pimpinanPertemuanNip: "",
    notulisNama: "Yulia Pratiwi, A.Md.Kep",
    notulisNip: "198807052024212005",
    susunanAcara:
      "- Pembukaan\n- Sambutan\n- Penyampaian Materi (Pemaparan Laporan Triwulan I PPI ke Komite Mutu)\n- Diskusi",
    notulenSebelumnya: "-",
    pembahasanHalaman1:
      "Insiden Rate HAIs Triwulan I Periode Januari - Maret 2026\n1. Ada 9 kejadian Phlebitis akibat pemasangan infus sebanyak 2.147 hari yaitu sekitar 4,1 ‰\n2. Tidak ada kejadian ISK akibat pemasangan kateter\n3. Tidak ada kejadian Decubitus akibat tirah baring lama\n4. Tidak ada kejadian VAP akibat pemasangan ventilator\n5. Ada 1 kejadian IDO akibat luka operasi yaitu sekitar 0,5%. Angka kejadian IDO masih berada di bawah target yaitu 2%\n\nKepatuhan Hand Hygiene Triwulan I Periode Januari - Maret 2026\n- Bulan Januari kepatuhan HH ada di angka 74%\n- Bulan Februari kepatuhan HH ada di angka 70%\n- Bulan Maret kepatuhan HH ada di angka 72%",
    pembahasanHalaman2:
      "Kepatuhan Penggunaan APD Triwulan I Periode Januari - Maret 2026\n- Bulan Januari kepatuhan APD ada di angka 95%\n- Bulan Februari kepatuhan APD ada di angka 93%\n- Bulan Maret kepatuhan APD ada di angka 91%",
    rekomendasi:
      "Rekomendasi HAIs Phlebitis\n1. Lakukan 5 momen cuci tangan salah satunya sebelum melakukan tindakan aseptik, seperti memasang infus\n2. Memakai APD sesuai tindakan yang dilakukan\n3. Pemilihan lokasi insersi yang tepat, gunakan transparan dressing\n4. Desinfeksi area konektor tempat menyuntik sebelum pemberian terapi\n\nRekomendasi Kepatuhan Hand Hygiene\n1. Edukasi staf tentang pentingnya HH & lakukan 5 moment HH setiap tindakan medis ke pasien\n\nRekomendasi Kepatuhan Penggunaan APD\n1. Edukasi petugas tentang pentingnya penggunaan APD\n2. Fasilitasi APD lengkap & demonstrasikan urutan pemakaian APD",
    pesertaHadir: [
      { id: "p-1", nama: "dr. Nurul Iman", unit: "Ketua PPI" },
      { id: "p-2", nama: "Wiwin. K", unit: "Sub Komite Mutu" },
      { id: "p-3", nama: "Chrysman", unit: "Ketua Komite Mutu" },
      { id: "p-4", nama: "Giandeno Arianda", unit: "Staf Mutu" },
      { id: "p-5", nama: "Adi Tresa Purnama", unit: "Staf Mutu (PIC Komite Mutu)" },
      { id: "p-6", nama: "Bina Betiana", unit: "Mutu (Sekretaris)" },
      { id: "p-7", nama: "Visi Fisnawati", unit: "IPCN" },
    ],
    dokumentasiFotos: [
      "/uploads/1787696191215_s6unn.jpg",
      "/uploads/1787696199997_8dhfeg.jpg",
      "/uploads/1787697365941_nt2cyo.jpg",
    ],
    statusRtl: "Selesai",
    createdAt: "2026-04-12T11:00:00.000Z",
  },
  {
    id: "rapat-seed-2",
    kategoriRapat: "Semester",
    judulRapat: "Rapat evaluasi capaian mutu semester 1 tahun 2026 dan sosialisasi survey budaya keselamatan pasien",
    nomorSurat: "010/MUTU/RSAM/VII/2026",
    klasifikasiSurat: "Biasa",
    lampiranSurat: "1 berkas",
    perihalSurat: "Rapat evaluasi capaian mutu semester 1 tahun 2026 dan sosialisasi survey budaya keselamatan pasien",
    tanggalSurat: "2026-07-08",
    kepadaYth: "Nama-nama terlampir",
    tujuanTempat: "Tempat",
    narasiUndangan:
      "Sehubungan dengan akan dilaksanakannya rapat evaluasi capaian mutu semester 1 tahun 2026 dan sosialisasi survey budaya keselamatan pasien di lingkungan UOBK RSUD Al-Mulk, untuk itu kami mengundang untuk hadir dalam agenda rapat tersebut yang akan dilaksanakan pada:",
    tanggalRapat: "2026-07-10",
    tempatRapat: "Ruang pertemuan Gd Baru Lt. 2",
    waktuRapat: "09:00 WIB s/d selesai",
    acaraRapat: "Rapat evaluasi capaian mutu semester 1 tahun 2026 dan sosialisasi survey budaya keselamatan pasien",
    pengundangJabatan: "Ketua Tim Mutu",
    pengundangKota: "UOBK RSUD Al-Mulk Kota Sukabumi",
    pengundangNama: "dr. Chrysman Andreria Hatulely",
    pengundangNip: "1993100820201211007",
    direkturJabatan: "DIREKTUR UOBK RSUD AL-MULK",
    direkturKota: "KOTA SUKABUMI",
    direkturNama: DEFAULT_DIREKTUR_NAME,
    direkturNip: DEFAULT_DIREKTUR_NIP,
    pimpinanPertemuanNama: "Asep Andi Januanto, S.Kep., Ners",
    pimpinanPertemuanNip: "",
    notulisNama: "Yulia Pratiwi, A.Md.Kep",
    notulisNip: "198807052024212005",
    susunanAcara:
      "- Pembukaan\n- Sambutan\n- Penyampaian Materi (Upaya Peningkatan Mutu & Keselamatan Pasien UOBK RSUD Al-Mulk)\n- Diskusi",
    notulenSebelumnya:
      "Tindak lanjut kepatuhan Hand Hygiene dan kelengkapan pengisian profil indikator setiap unit layanan telah dilaksanakan.",
    pembahasanHalaman1:
      "1. Capaian INM Periode Berjalan yang perlu penguatan dan evaluasi:\n   - Kepatuhan kebersihan tangan\n   - Kepatuhan penggunaan formularium nasional\n   - Kepatuhan jam visite dokter spesialis\n\n2. Capaian IMP-RS yang belum tercapai optimal:\n   - Mengurangi risiko infeksi akibat perawatan kesehatan (Phlebitis)\n   - Indikator sesuai tujuan strategis RS (Pemantauan dan evaluasi pelaksanaan pelatihan SDM 20 jam per tahun)\n\n3. Indikator Manajemen Risiko:\n   - FMEA kebersihan lingkungan UOBK RSUD Al-Mulk\n\n4. Capaian IMP-Unit pada layanan rawat jalan, IGD, penunjang, dan rawat inap melalui pelaporan rutin PIC Data OPTIMUS.",
    pembahasanHalaman2:
      "5. Evaluasi Pelaporan Insiden Keselamatan Pasien (IKP):\n   - Pemantauan kategori KNC, KTC, KTD, KPC, serta pelaporan online Kemenkes tepat waktu.\n   - Penguatan budaya pelaporan insiden (no blaming culture) di seluruh unit pelayanan.\n\n6. Evaluasi Survei Budaya Keselamatan Pasien & Kelengkapan Respon Tanggapan Petugas Kebersihan < 15 Menit per formulir harian unit.",
    rekomendasi:
      "1. Pengecekan penggunaan obat FORNAS berdasarkan peresepan dokter oleh Tim Farmasi dan Komite Medik.\n2. Penerbitan/evaluasi SK Indikator Mutu Unit sesuai kebutuhan layanan terkini.\n3. Supervisi kepatuhan 5 momen kebersihan tangan dan ketepatan penginputan data harian PIC Data pada aplikasi OPTIMUS paling lambat tanggal 5 setiap bulan.",
    daftarUndangan: DEFAULT_PESERTA_UNDANGAN_RSUD,
    pesertaHadir: [
      { id: "p2-1", nama: "dr. Fety Lies Priyanti", unit: "Yanmed" },
      { id: "p2-2", nama: "Asep Andi Januanto, S.Kep., Ners", unit: "Penunjang & Mutu" },
      { id: "p2-3", nama: "Nina Marlina, S.ST", unit: "Kebidanan" },
      { id: "p2-4", nama: "Elsa Ganjar Sari, S.Tr.Kes", unit: "Laboratorium" },
      { id: "p2-5", nama: "Siti Hindun, A.Md.Kes", unit: "Rekam Medik" },
      { id: "p2-6", nama: "Lati Nurlatifah, S.Tr.Gz", unit: "Pengelola Keuangan" },
      { id: "p2-7", nama: "dr. Chrysman Andreria Hatulely", unit: "Tim Mutu" },
      { id: "p2-8", nama: "Peri Sugiri, A.Md.Kep", unit: "IGD" },
      { id: "p2-9", nama: "Fitryani Intan Putri Utari, S.K.M", unit: "Humas & PKRS" },
      { id: "p2-10", nama: "Wiwin Kusmiati, S.ST", unit: "Tim Mutu" },
      { id: "p2-11", nama: "Adi Tresa Purnama, A.M.Kep", unit: "Tim Mutu" },
      { id: "p2-12", nama: "Diman Ruslan, A.Md.Farm", unit: "Tim Mutu" },
      { id: "p2-13", nama: "Yulia Pratiwi, A.Md.Kep", unit: "Tim Mutu" },
      { id: "p2-14", nama: "Fitria Wulandari, AMKL", unit: "Kesling" },
      { id: "p2-15", nama: "Agus Mulyana, A.M.Kep", unit: "Umum & Kepegawaian" },
      { id: "p2-16", nama: "Asep Wahyu, S.Kep., Ners", unit: "Keperawatan" },
      { id: "p2-17", nama: "Apt. Zalfa Zainisa, S.Farm", unit: "Farmasi" },
      { id: "p2-18", nama: "Arip Sopana, S.Kep.Ners", unit: "Perawat / TimMutu" },
      { id: "p2-19", nama: "Panji Pradea, A.Md.Rad", unit: "Radiologi" },
      { id: "p2-20", nama: "Ria Meliani, A.Md.Kep", unit: "HCU / ICU" },
      { id: "p2-21", nama: "Siti Hani Yunita Lia, A.M.Kep", unit: "Ranap Aisyah" },
      { id: "p2-22", nama: "Rusbandi, S.Kep., Ners", unit: "Ranap Fatimah" },
      { id: "p2-23", nama: "Rany Nelvia Hermawati, A.M.Kep", unit: "Poliklinik" },
      { id: "p2-24", nama: "Giandeno Arianda, S.K.M", unit: "Tim Mutu" },
    ],
    dokumentasiFotos: [
      "/uploads/1787696191215_s6unn.jpg",
      "/uploads/1787696199997_8dhfeg.jpg",
      "/uploads/1787697365941_nt2cyo.jpg",
    ],
    statusRtl: "Selesai",
    createdAt: "2026-07-10T09:00:00.000Z",
  },
];
