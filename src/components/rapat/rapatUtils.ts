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
  lampiranSurat: string;
  perihalSurat: string;
  tanggalSurat: string; // YYYY-MM-DD
  kepadaYth: string;
  narasiUndangan: string;
  tanggalRapat: string; // YYYY-MM-DD
  tempatRapat: string;
  waktuRapat: string;
  pengundangJabatan: string;
  pengundangKota: string;
  pengundangNama: string;
  direkturJabatan: string;
  direkturKota: string;
  direkturNama: string;
  direkturNip: string;
  pimpinanPertemuanNama: string;
  notulisNama: string;
  susunanAcara: string;
  notulenSebelumnya: string;
  pembahasanHalaman1: string;
  pembahasanHalaman2: string;
  rekomendasi: string;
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
    lampiranSurat: "1 berkas",
    perihalSurat: "Undangan",
    tanggalSurat: "2026-04-11",
    kepadaYth: "Seluruh Tim PPI dan Komite Mutu",
    narasiUndangan:
      "Sehubungan diperlukannya rapat koordinasi / pertemuan berkala Komite Mutu Rumah Sakit dengan Tim PPI, maka dengan ini kami mengundang Bapak/Ibu dalam rapat koordinasi yang akan dilaksanakan pada :",
    tanggalRapat: "2026-04-12",
    tempatRapat: "Ruang Pertemuan Lantai 2",
    waktuRapat: "Pukul 11:00 WIB s.d Selesai",
    pengundangJabatan: "Ketua PPI UOBK RSUD Al-Mulk",
    pengundangKota: "Kota Sukabumi",
    pengundangNama: "dr. Nurul Iman",
    direkturJabatan: "DIREKTUR UOBK RSUD AL-MULK",
    direkturKota: "KOTA SUKABUMI",
    direkturNama: DEFAULT_DIREKTUR_NAME,
    direkturNip: DEFAULT_DIREKTUR_NIP,
    pimpinanPertemuanNama: "dr. Nurul Iman",
    notulisNama: "Visi Fisnawati, Amd.Kep.",
    susunanAcara:
      "1. Pembukaan\n2. Pemaparan Laporan Triwulan I PPI ke Komite Mutu\n3. Pembahasan & Evaluasi\n4. Penutup",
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
    kategoriRapat: "Triwulan",
    judulRapat: "Rapat Evaluasi Capaian Indikator Mutu (INM, IMP-RS, IMP-Unit & SPM) bersama Direktur, Para Kasie & PIC Data",
    nomorSurat: "005/088/KM-PMKP/VII/2026",
    lampiranSurat: "1 berkas",
    perihalSurat: "Undangan",
    tanggalSurat: "2026-07-08",
    kepadaYth: "Direktur, Para Kasie, Kepala Ruangan, dan Seluruh PIC Data Mutu",
    narasiUndangan:
      "Sehubungan diperlukannya evaluasi berkala capaian indikator mutu rumah sakit (INM, IMP-RS, IMP-Unit, SPM) dan pelaporan IKP serta manajemen risiko, maka dengan ini kami mengundang Bapak/Ibu dalam rapat evaluasi yang akan dilaksanakan pada :",
    tanggalRapat: "2026-07-10",
    tempatRapat: "Aula Pertemuan Lantai 2 UOBK RSUD Al-Mulk",
    waktuRapat: "Pukul 09:00 WIB s.d Selesai",
    pengundangJabatan: "Ketua Komite Mutu UOBK RSUD Al-Mulk",
    pengundangKota: "Kota Sukabumi",
    pengundangNama: "Chrysman",
    direkturJabatan: "DIREKTUR UOBK RSUD AL-MULK",
    direkturKota: "KOTA SUKABUMI",
    direkturNama: DEFAULT_DIREKTUR_NAME,
    direkturNip: DEFAULT_DIREKTUR_NIP,
    pimpinanPertemuanNama: DEFAULT_DIREKTUR_NAME,
    notulisNama: "Adi Tresa Purnama",
    susunanAcara:
      "1. Pembukaan & Arahan Direktur UOBK RSUD Al-Mulk\n2. Pemaparan Evaluasi Capaian INM, IMP-RS, IMP-Unit & SPM\n3. Evaluasi Ketepatan Waktu Penginputan PIC Data Ruangan\n4. Penyusunan Rencana Tindak Lanjut (PDSA) & Penutup",
    notulenSebelumnya:
      "Tindak lanjut kepatuhan Hand Hygiene dan kelengkapan pengisian profil indikator setiap unit layanan telah dilaksanakan.",
    pembahasanHalaman1:
      "Evaluasi Capaian Indikator Mutu Rumah Sakit & Ketepatan Pelaporan PIC Data\n1. Kepatuhan Identifikasi Pasien, Waktu Tanggap Seksio Sesaria Emergensi, dan Penundaan Operasi Elektif telah mencapai standar target nasional.\n2. Kepatuhan Jam Visite Dokter Spesialis dan Waktu Tunggu Rawat Jalan masih memerlukan penguatan koordinasi jadwal DPJP di poliklinik dan ruang rawat inap.\n3. Validasi dan penginputan data harian oleh PIC Data Unit melalui sistem OPTIMUS berjalan rutin setiap bulan.",
    pembahasanHalaman2:
      "Evaluasi Pelaporan Insiden Keselamatan Pasien (IKP) & Manajemen Risiko\n- Seluruh kepala ruangan dan PIC unit didorong mempertahankan budaya lapor insiden (no blaming culture) maksimal 2x24 jam.\n- Pemantauan register risiko unit klinis dan non-klinis dilakukan berkala setiap triwulan.",
    rekomendasi:
      "Rekomendasi Peningkatan Capaian Mutu & Pengelolaan Data\n1. Para Kasie dan Kepala Ruangan melakukan supervisi rutin terhadap kepatuhan SOP klinis dan ketepatan jam pelayanan.\n2. Setiap PIC Data Ruangan wajib menyelesaikan penginputan dan verifikasi data mutu pada aplikasi OPTIMUS paling lambat tanggal 5 setiap awal bulan berikutnya.\n3. Komite Mutu melaksanakan umpan balik (feedback) capaian mutu ke seluruh unit pelayanan setiap triwulan.",
    pesertaHadir: [
      { id: "p2-1", nama: DEFAULT_DIREKTUR_NAME, unit: "Direktur UOBK RSUD Al-Mulk" },
      { id: "p2-2", nama: "Chrysman", unit: "Ketua Komite Mutu" },
      { id: "p2-3", nama: "Wiwin. K", unit: "Sub Komite Mutu" },
      { id: "p2-4", nama: "Adi Tresa Purnama", unit: "Staf Mutu (PIC Komite Mutu)" },
      { id: "p2-5", nama: "Giandeno Arianda", unit: "Staf Mutu" },
      { id: "p2-6", nama: "Bina Betiana", unit: "Sekretaris Komite Mutu" },
      { id: "p2-7", nama: "dr. Nurul Iman", unit: "Ketua Tim PPI" },
      { id: "p2-8", nama: "Visi Fisnawati", unit: "IPCN" },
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
