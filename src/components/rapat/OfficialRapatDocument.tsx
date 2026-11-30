import React from "react";
import { Upload } from "lucide-react";
import {
  RapatKoordinasiRecord,
  buildAttendanceRows,
  chunkTableRows,
  formatIndonesianDateComma,
  formatIndonesianDateLong,
  formatSlashDate,
} from "./rapatUtils";

interface OfficialRapatDocumentProps {
  record: RapatKoordinasiRecord;
  onUpdatePhoto?: (slotIndex: number, dataUrl: string) => void;
}

/**
 * Vector emblem of Pemerintah Kota Sukabumi (Shield with Kujang, Star, Paddy-Cotton, and Ribbon)
 */
const PemkotSukabumiLogo: React.FC<{ className?: string }> = ({
  className = "w-[60px] h-[66px]",
}) => (
  <svg
    viewBox="0 0 120 132"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Lambang Pemerintah Kota Sukabumi"
  >
    <path
      d="M18 14H102V64C102 92 60 112 60 112C60 112 18 92 18 64V14Z"
      fill="#14532d"
      stroke="#111827"
      strokeWidth="3.5"
    />
    <path
      d="M60 14H102V64C102 92 60 112 60 112V14Z"
      fill="#111827"
    />
    <polygon
      points="60,20 63.2,27.5 71.2,28.2 65,33.4 67,41.2 60,37 53,41.2 55,33.4 48.8,28.2 56.8,27.5"
      fill="#facc15"
    />
    <path
      d="M34 38C27 56 35 78 54 92"
      stroke="#facc15"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeDasharray="3 4"
    />
    <path
      d="M86 38C93 56 85 78 66 92"
      stroke="#22c55e"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeDasharray="3 4"
    />
    <path
      d="M58 42C63 45 67 53 65 64C64 70 61 74 61 79H55C55 72 52 67 53 58C54 50 56 45 58 42Z"
      fill="#ffffff"
      stroke="#111827"
      strokeWidth="1.2"
    />
    <rect x="55" y="79" width="7" height="9" rx="1.5" fill="#d97706" />
    <path
      d="M12 106C28 119 92 119 108 106L113 116C94 129 26 129 7 116L12 106Z"
      fill="#facc15"
      stroke="#111827"
      strokeWidth="2.5"
    />
    <text
      x="60"
      y="119"
      textAnchor="middle"
      fill="#111827"
      fontSize="6.2"
      fontWeight="bold"
      fontFamily="Arial, sans-serif"
    >
      REUGREUG PAGEUH REPEH RAPIH
    </text>
  </svg>
);

/**
 * Official Kop Surat UOBK RSUD Al-Mulk (matching PDF Pages 1, 11, 12, 13, 14)
 * variant="undangan" shows KARS + RSUD Al-Mulk badge on top right like PDF Page 1;
 * variant="standard" shows RSUD Al-Mulk logo on top right like PDF Pages 11-14.
 */
const KopSuratResmi: React.FC<{ variant?: "undangan" | "standard" }> = ({
  variant = "standard",
}) => (
  <header className="w-full pb-2 mb-4 border-b-[2.5px] border-black select-none">
    <div className="flex items-center justify-between gap-2">
      {/* Left Logo: Pemkot Sukabumi */}
      <div className="w-[74px] flex items-center justify-start shrink-0">
        <PemkotSukabumiLogo className="w-[58px] h-[64px]" />
      </div>

      {/* Center Official Typography */}
      <div className="flex-1 text-center leading-[1.2] text-black">
        <p className="text-[13.5pt] font-bold tracking-wide uppercase">
          PEMERINTAH KOTA SUKABUMI
        </p>
        <p className="text-[13.5pt] font-bold tracking-wide uppercase">
          DINAS KESEHATAN
        </p>
        <p className="text-[15.5pt] font-extrabold tracking-wide uppercase">
          UOBK RSUD AL-MULK
        </p>
        <p className="text-[9.5pt] font-normal mt-0.5">
          Jl. Pelabuhan II KM 6, Lembursitu Kota Sukabumi Tlp (0266) 6243088
        </p>
        <p className="text-[9.5pt] font-normal">
          Kode Pos 43169 email : <span className="underline">rsudalmulk@gmail.com</span>
        </p>
      </div>

      {/* Right Logo */}
      <div className="w-[74px] flex flex-col items-center justify-center shrink-0">
        {variant === "undangan" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/images/rapat/logo_rsud_almulk.png"
            alt="Logo KARS Akreditasi dan RSUD Al-Mulk"
            className="w-[72px] h-[60px] object-contain"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/uploads/hospital_logo.png"
            alt="Logo UOBK RSUD Al-Mulk"
            className="w-[56px] h-[56px] object-contain"
          />
        )}
      </div>
    </div>
  </header>
);

/**
 * Single physical F4 sheet (215mm x 330mm, 25mm margins).
 */
const RapatF4Page: React.FC<{
  id: string;
  pageLabel: string;
  isEditable: boolean;
  children: React.ReactNode;
}> = React.memo(({ id, pageLabel, isEditable, children }) => (
  <section
    id={id}
    data-testid={id}
    data-page-label={pageLabel}
    style={{ contentVisibility: "visible", contain: "layout style" }}
    className="official-f4-page bg-white text-black shadow-[0_2px_10px_rgba(15,23,42,0.08)] border border-slate-300/90 relative flex flex-col justify-between transform-gpu"
  >
    <div
      className={`official-f4-body flex-1 outline-none text-black ${
        isEditable ? "cursor-text ring-2 ring-emerald-400/50 rounded-xs" : ""
      }`}
      contentEditable={isEditable}
      suppressContentEditableWarning
      spellCheck={false}
    >
      {children}
    </div>
  </section>
));
RapatF4Page.displayName = "RapatF4Page";

export default function OfficialRapatDocument({
  record,
  onUpdatePhoto,
}: OfficialRapatDocumentProps) {
  const isDirectEditMode = false;

  const attendanceRowsAll = buildAttendanceRows(record.pesertaHadir, 25);
  const attendancePages = chunkTableRows(attendanceRowsAll, 25);

  const undanganListClean = (record.daftarUndangan || []).filter(
    (u) => u.nama.trim() || u.unit.trim(),
  );
  // First attachment page holds title + ~25 rows comfortably on F4, continuation pages hold ~28 rows
  const undanganPages: { startNo: number; rows: typeof undanganListClean; isFirst: boolean }[] =
    [];
  if (undanganListClean.length > 0) {
    const firstChunk = undanganListClean.slice(0, 25);
    undanganPages.push({ startNo: 1, rows: firstChunk, isFirst: true });
    let cursor = 25;
    while (cursor < undanganListClean.length) {
      const nextChunk = undanganListClean.slice(cursor, cursor + 28);
      undanganPages.push({ startNo: cursor + 1, rows: nextChunk, isFirst: false });
      cursor += 28;
    }
  }

  const formattedTanggalSurat = formatIndonesianDateLong(record.tanggalSurat);
  const formattedHariTanggalKoma = formatIndonesianDateComma(record.tanggalRapat);
  const formattedTanggalNotulen = formatSlashDate(record.tanggalRapat);
  const cleanWaktu = (record.waktuRapat || "09:00 WIB s/d selesai").replace(
    /^Pukul\s*:?\s*/i,
    "",
  );

  // Page 14 PDF shows 2 large landscape documentation photos stacked vertically under Kop Surat
  const photos = [
    record.dokumentasiFotos?.[0] || "/uploads/1787696191215_s6unn.jpg",
    record.dokumentasiFotos?.[1] || "/uploads/1787696199997_8dhfeg.jpg",
  ];

  const handlePhotoFileChange = (
    slotIdx: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file || !onUpdatePhoto) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdatePhoto(slotIdx, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="official-mutu-desk">
      <div className="official-mutu-book w-full overflow-visible pb-6 print:pb-0">
        <div
          data-testid="rapat-f4-pages-grid"
          className="official-pages-grid flex flex-col items-center gap-7 w-full mx-auto print:block print:w-full"
        >
          {/* =================================================================
              HALAMAN 1: SURAT UNDANGAN PERTEMUAN (Persis Halaman 1 PDF)
          ================================================================= */}
          <RapatF4Page
            id="rapat-page-1-undangan"
            pageLabel="1"
            isEditable={isDirectEditMode}
          >
            <KopSuratResmi variant="undangan" />

            {/* Tanggal Surat Kanan Atas */}
            <div className="text-right text-[11.5pt] mb-4">
              Sukabumi, {formattedTanggalSurat}
            </div>

            {/* Blok Nomor / Klasifikasi / Perihal & Kepada Yth */}
            <div className="grid grid-cols-12 gap-4 text-[11.5pt] leading-[1.45]">
              <div className="col-span-7 space-y-1">
                <div className="grid grid-cols-12 items-start">
                  <span className="col-span-4">Nomor</span>
                  <span className="col-span-8">: {record.nomorSurat || ""}</span>
                </div>
                <div className="grid grid-cols-12 items-start">
                  <span className="col-span-4">Klasifikasi</span>
                  <span className="col-span-8">
                    : {record.klasifikasiSurat || "Biasa"}
                  </span>
                </div>
                <div className="grid grid-cols-12 items-start">
                  <span className="col-span-4">Perihal</span>
                  <span className="col-span-8 flex gap-1">
                    <span>:</span>
                    <span>{record.perihalSurat || record.judulRapat}</span>
                  </span>
                </div>
              </div>

              <div className="col-span-5 pl-4 space-y-0.5">
                <p>Kepada yth</p>
                <p>{record.kepadaYth || "Nama-nama terlampir"}</p>
                <p>Di</p>
                <p>{record.tujuanTempat || "Tempat"}</p>
              </div>
            </div>

            {/* Isi Surat Undangan */}
            <div className="mt-8 space-y-4 text-[11.5pt] leading-[1.6] text-justify">
              <p>Dengan hormat,</p>

              <p className="indent-10">{record.narasiUndangan}</p>

              <div className="pl-10 space-y-1 py-1">
                <div className="grid grid-cols-12 items-start">
                  <span className="col-span-4">Hari, Tanggal</span>
                  <span className="col-span-8">: {formattedHariTanggalKoma}</span>
                </div>
                <div className="grid grid-cols-12 items-start">
                  <span className="col-span-4">Tempat</span>
                  <span className="col-span-8">: {record.tempatRapat}</span>
                </div>
                <div className="grid grid-cols-12 items-start">
                  <span className="col-span-4">Pukul</span>
                  <span className="col-span-8">: {cleanWaktu}</span>
                </div>
                <div className="grid grid-cols-12 items-start">
                  <span className="col-span-4">Acara</span>
                  <span className="col-span-8 flex gap-1 text-left">
                    <span>:</span>
                    <span>
                      {record.acaraRapat || record.perihalSurat || record.judulRapat}
                    </span>
                  </span>
                </div>
              </div>

              <p className="indent-10">
                Demikian surat ini kami sampaikan, atas perhatian dan kerjasamanya kami
                ucapkan terima kasih.
              </p>
            </div>

            {/* Tanda Tangan Pengundang Kanan Bawah */}
            <div className="mt-12 flex justify-end pr-2 text-[11.5pt] leading-[1.4]">
              <div className="text-left min-w-[250px]">
                <p>Sukabumi, {formattedTanggalSurat}</p>
                <p className="mt-1">{record.pengundangJabatan || "Ketua Tim Mutu"}</p>
                <p>{record.pengundangKota || "UOBK RSUD Al-Mulk Kota Sukabumi"}</p>
                <div className="h-16" />
                <p className="font-semibold underline underline-offset-4">
                  {record.pengundangNama}
                </p>
                {record.pengundangNip && (
                  <p className="text-[11pt] mt-0.5">NIP. {record.pengundangNip}</p>
                )}
              </div>
            </div>
          </RapatF4Page>

          {/* =================================================================
              HALAMAN LAMPIRAN UNDANGAN: DAFTAR PESERTA UNDANGAN (PDF Hal 2-3)
          ================================================================= */}
          {undanganPages.map((uPage, pIdx) => (
            <RapatF4Page
              key={`lampiran-undangan-${pIdx}`}
              id={
                pIdx === 0
                  ? "rapat-page-lampiran-undangan"
                  : `rapat-page-lampiran-undangan-${pIdx + 1}`
              }
              pageLabel={`1.${pIdx + 1}`}
              isEditable={isDirectEditMode}
            >
              {uPage.isFirst && (
                <div className="text-center mb-5 mt-1">
                  <h2 className="text-[11.5pt] font-bold uppercase tracking-wide">
                    DAFTAR PESERTA UNDANGAN
                  </h2>
                </div>
              )}

              <table className="w-full border-collapse border border-black text-[10.5pt] leading-[1.35]">
                {uPage.isFirst && (
                  <thead>
                    <tr className="text-center font-bold">
                      <th className="border border-black py-1.5 px-2 w-[42px]">NO</th>
                      <th className="border border-black py-1.5 px-3 w-[44%]">
                        UNIT/BIDANG/PROFESI
                      </th>
                      <th className="border border-black py-1.5 px-3">NAMA</th>
                    </tr>
                  </thead>
                )}
                <tbody>
                  {uPage.rows.map((row, rIdx) => (
                    <tr key={row.id || rIdx}>
                      <td className="border border-black py-1.5 px-2 text-center align-top">
                        {uPage.startNo + rIdx}
                      </td>
                      <td className="border border-black py-1.5 px-2.5 text-left align-top">
                        {row.unit}
                      </td>
                      <td className="border border-black py-1.5 px-2.5 text-left align-top whitespace-pre-line">
                        {row.nama}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </RapatF4Page>
          ))}

          {/* =================================================================
              HALAMAN DAFTAR HADIR PERTEMUAN (Persis Halaman 11 PDF, 25 Baris)
          ================================================================= */}
          {attendancePages.map((rowsChunk, pageIdx) => {
            const isLastAttendancePage = pageIdx === attendancePages.length - 1;
            return (
              <RapatF4Page
                key={`daftar-hadir-${pageIdx}`}
                id={
                  pageIdx === 0
                    ? "rapat-page-2-daftar-hadir"
                    : `rapat-page-2-daftar-hadir-${pageIdx + 1}`
                }
                pageLabel={`2${pageIdx > 0 ? `.${pageIdx + 1}` : ""}`}
                isEditable={isDirectEditMode}
              >
                <KopSuratResmi variant="standard" />

                <div className="text-center my-2">
                  <h2 className="text-[11.5pt] font-bold tracking-wide uppercase underline underline-offset-4">
                    DAFTAR HADIR PERTEMUAN
                  </h2>
                </div>

                <div className="space-y-0.5 text-[10.5pt] mb-2.5 leading-[1.35]">
                  <div className="grid grid-cols-12 items-start">
                    <span className="col-span-3">Hari/Tanggal</span>
                    <span className="col-span-9">: {formattedHariTanggalKoma}</span>
                  </div>
                  <div className="grid grid-cols-12 items-start">
                    <span className="col-span-3">Agenda</span>
                    <span className="col-span-9 flex gap-1">
                      <span>:</span>
                      <span>{record.judulRapat}</span>
                    </span>
                  </div>
                </div>

                <table className="w-full border-collapse border border-black text-[10pt] leading-[1.25]">
                  <thead>
                    <tr className="text-center font-bold">
                      <th className="border border-black py-1 px-2 w-[38px]">NO</th>
                      <th className="border border-black py-1 px-3 w-[36%]">NAMA</th>
                      <th className="border border-black py-1 px-3 w-[30%]">UNIT</th>
                      <th className="border border-black py-1 px-3">TANDA TANGAN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rowsChunk.map((row) => (
                      <tr key={row.no} className="h-[22.5px]">
                        <td className="border border-black px-2 py-0.5 text-left font-normal">
                          {row.no}.
                        </td>
                        <td className="border border-black px-2.5 py-0.5 text-left">
                          {row.nama}
                        </td>
                        <td className="border border-black px-2.5 py-0.5 text-left">
                          {row.unit}
                        </td>
                        <td className="border border-black px-2.5 py-0.5" />
                      </tr>
                    ))}
                  </tbody>
                </table>

                {isLastAttendancePage && (
                  <div className="mt-4 flex justify-end pr-2 text-[10.5pt] leading-[1.35]">
                    <div className="text-center min-w-[270px]">
                      <p className="font-semibold uppercase">
                        {record.direkturJabatan || "DIREKTUR UOBK RSUD AL-MULK"}
                      </p>
                      <p className="font-semibold uppercase">
                        {record.direkturKota || "KOTA SUKABUMI"}
                      </p>
                      <div className="h-14" />
                      <p
                        data-testid="f4-direktur-name"
                        className="font-bold underline underline-offset-4"
                      >
                        {record.direkturNama}
                      </p>
                      <p data-testid="f4-direktur-nip" className="font-medium">
                        NIP. {record.direkturNip}
                      </p>
                    </div>
                  </div>
                )}
              </RapatF4Page>
            );
          })}

          {/* =================================================================
              HALAMAN NOTULEN PERTEMUAN 1 (Persis Halaman 12 PDF)
          ================================================================= */}
          <RapatF4Page
            id="rapat-page-4-notulen-1"
            pageLabel="4"
            isEditable={isDirectEditMode}
          >
            <KopSuratResmi variant="standard" />

            <table className="w-full border-collapse border border-black text-[11pt] leading-[1.45]">
              <tbody>
                <tr>
                  <td
                    rowSpan={2}
                    className="border border-black p-2.5 align-top font-semibold w-[23%]"
                  >
                    Notulen Pertemuan
                  </td>
                  <td colSpan={2} className="border border-black p-2.5 font-medium min-h-[38px]">
                    {record.judulRapat}
                  </td>
                </tr>
                <tr>
                  <td className="border border-black px-2.5 py-1.5 w-[40%]">
                    Tanggal: {formattedTanggalNotulen}
                  </td>
                  <td className="border border-black px-2.5 py-1.5">
                    Pukul: {cleanWaktu}
                  </td>
                </tr>

                <tr>
                  <td className="border border-black p-2.5 align-top font-semibold">
                    Susunan Acara
                  </td>
                  <td
                    colSpan={2}
                    className="border border-black p-2.5 whitespace-pre-line align-top"
                  >
                    {record.susunanAcara}
                  </td>
                </tr>

                <tr>
                  <td className="border border-black p-2.5 align-top font-semibold">
                    Notulen Sebelumnya
                  </td>
                  <td
                    colSpan={2}
                    className="border border-black p-2.5 whitespace-pre-line align-top min-h-[54px]"
                  >
                    {record.notulenSebelumnya || "-"}
                  </td>
                </tr>

                <tr className="h-[136mm]">
                  <td className="border border-black p-2.5 align-top font-semibold">
                    Pembahasan
                  </td>
                  <td
                    colSpan={2}
                    className="border border-black p-3 align-top whitespace-pre-line leading-[1.55]"
                  >
                    {record.pembahasanHalaman1}
                  </td>
                </tr>
              </tbody>
            </table>
          </RapatF4Page>

          {/* =================================================================
              HALAMAN NOTULEN PERTEMUAN 2 & REKOMENDASI + TTD (Persis Halaman 13 PDF)
          ================================================================= */}
          <RapatF4Page
            id="rapat-page-5-notulen-2"
            pageLabel="5"
            isEditable={isDirectEditMode}
          >
            <KopSuratResmi variant="standard" />

            <table className="w-full border-collapse border border-black text-[11pt] leading-[1.45]">
              <tbody>
                <tr className="h-[94mm]">
                  <td className="border border-black p-2.5 align-top w-[23%]" />
                  <td className="border border-black p-3 align-top whitespace-pre-line leading-[1.55]">
                    {record.pembahasanHalaman2 || "-"}
                  </td>
                </tr>

                <tr className="h-[98mm]">
                  <td className="border border-black p-2.5 align-top font-semibold w-[23%]">
                    Rekomendasi
                  </td>
                  <td className="border border-black p-3 align-top whitespace-pre-line leading-[1.55]">
                    {record.rekomendasi}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Tanda Tangan Pimpinan Pertemuan (Kiri) & Notulen (Kanan) sesuai PDF Page 13 */}
            <div className="mt-6 grid grid-cols-2 gap-8 text-[11pt] px-4 leading-[1.35]">
              <div className="text-left pl-4">
                <p className="font-medium">Pimpinan Pertemuan</p>
                <div className="h-14" />
                <p className="font-semibold border-b border-dotted border-black inline-block min-w-[210px] pb-0.5">
                  {record.pimpinanPertemuanNama}
                </p>
                <p className="mt-0.5">
                  NIP. {record.pimpinanPertemuanNip || ""}
                </p>
              </div>

              <div className="text-left pl-8">
                <p className="font-medium">Notulen</p>
                <div className="h-14" />
                <p className="font-semibold border-b border-dotted border-black inline-block min-w-[210px] pb-0.5">
                  {record.notulisNama}
                </p>
                <p className="mt-0.5">
                  NIP. {record.notulisNip || ""}
                </p>
              </div>
            </div>
          </RapatF4Page>

          {/* =================================================================
              HALAMAN DOKUMENTASI KEGIATAN (Persis Halaman 14 PDF: Kop + 2 Foto Besar)
          ================================================================= */}
          <RapatF4Page
            id="rapat-page-3-dokumentasi"
            pageLabel="6"
            isEditable={isDirectEditMode}
          >
            <KopSuratResmi variant="standard" />

            <div className="text-center mb-4">
              <h2 className="text-[12pt] font-bold uppercase underline underline-offset-4 text-black">
                DOKUMENTASI
              </h2>
            </div>

            <div className="flex flex-col gap-5 items-stretch">
              {photos.map((photoSrc, idx) => (
                <div
                  key={idx}
                  className="relative group w-full h-[98mm] border border-slate-300 bg-slate-100 overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoSrc}
                    alt={`Dokumentasi Rapat ${idx + 1}`}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  {onUpdatePhoto && (
                    <label
                      contentEditable={false}
                      className="no-print absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/70 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                    >
                      <Upload size={12} />
                      Ganti Foto {idx + 1}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePhotoFileChange(idx, e)}
                      />
                    </label>
                  )}
                </div>
              ))}
            </div>
          </RapatF4Page>
        </div>
      </div>
    </div>
  );
}
