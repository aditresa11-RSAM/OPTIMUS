import React from "react";
import { Upload } from "lucide-react";
import {
  RapatKoordinasiRecord,
  buildAttendanceRows,
  formatIndonesianDateLong,
  formatIndonesianDateWithDay,
} from "./rapatUtils";

interface OfficialRapatDocumentProps {
  record: RapatKoordinasiRecord;
  onUpdatePhoto?: (slotIndex: number, dataUrl: string) => void;
}

/**
 * Vector emblem of Pemerintah Kota Sukabumi (Shield with Kujang, Star, Paddy-Cotton, and Ribbon)
 */
const PemkotSukabumiLogo: React.FC<{ className?: string }> = ({
  className = "w-[58px] h-[64px]",
}) => (
  <svg
    viewBox="0 0 120 132"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Lambang Pemerintah Kota Sukabumi"
  >
    {/* Outer Shield */}
    <path
      d="M18 14H102V64C102 92 60 112 60 112C60 112 18 92 18 64V14Z"
      fill="#14532d"
      stroke="#111827"
      strokeWidth="3.5"
    />
    {/* Right half dark background */}
    <path
      d="M60 14H102V64C102 92 60 112 60 112V14Z"
      fill="#111827"
    />
    {/* Gold Star at top */}
    <polygon
      points="60,20 63.2,27.5 71.2,28.2 65,33.4 67,41.2 60,37 53,41.2 55,33.4 48.8,28.2 56.8,27.5"
      fill="#facc15"
    />
    {/* Paddy & Cotton Wreath arcs */}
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
    {/* White Kujang in Center */}
    <path
      d="M58 42C63 45 67 53 65 64C64 70 61 74 61 79H55C55 72 52 67 53 58C54 50 56 45 58 42Z"
      fill="#ffffff"
      stroke="#111827"
      strokeWidth="1.2"
    />
    <rect x="55" y="79" width="7" height="9" rx="1.5" fill="#d97706" />
    {/* Bottom Gold Scroll Ribbon */}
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
 * Official Kop Surat Header (supports 1-logo for Undangan or 2-logo for Daftar Hadir & Notulen)
 */
const KopSuratResmi: React.FC<{ twoLogos?: boolean }> = ({ twoLogos = true }) => (
  <header className="w-full pb-2.5 mb-4 border-b-[3px] border-double border-black select-none">
    <div className="flex items-center justify-between gap-3">
      {/* Left Logo: Pemkot Sukabumi */}
      <div className="w-[68px] flex items-center justify-start shrink-0">
        <PemkotSukabumiLogo className="w-[58px] h-[64px]" />
      </div>

      {/* Center Official Typography */}
      <div className="flex-1 text-center leading-[1.22] text-black">
        <p className="text-[13.5pt] font-bold tracking-wide uppercase">
          PEMERINTAH KOTA SUKABUMI
        </p>
        <p className="text-[13.5pt] font-bold tracking-wide uppercase">
          DINAS KESEHATAN
        </p>
        <p className="text-[15.5pt] font-extrabold tracking-wide uppercase">
          UOBK RSUD AL-MULK
        </p>
        <p className="text-[10pt] font-normal mt-0.5">
          Jl. Pelabuhan II KM. 6 Lembursitu, Kota Sukabumi Telp (0266) 6243088
        </p>
        <p className="text-[10pt] font-normal">
          Kode Pos 43169 email :{" "}
          <span className="underline">rsudalmulk@gmail.com</span>
        </p>
      </div>

      {/* Right Logo: RSUD Al-Mulk (shown on Daftar Hadir & Notulen) */}
      <div className="w-[68px] flex flex-col items-center justify-center shrink-0">
        {twoLogos && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/uploads/hospital_logo.png"
              alt="Logo UOBK RSUD Al-Mulk"
              className="w-[52px] h-[52px] object-contain"
            />
            <span className="text-[6.5pt] font-extrabold text-emerald-900 leading-tight text-center mt-0.5">
              RSUD AL-MULK
              <br />
              Kota Sukabumi
            </span>
          </>
        )}
      </div>
    </div>
  </header>
);

/**
 * Single physical F4 sheet (215mm x 330mm, 25mm / 2.5cm margins on all four sides).
 * Pre-laid-out with lightweight shadow and opt-in contentEditable so wheel scrolling
 * anywhere over the F4 paper runs at native 120/144Hz without hit-test or layout lag.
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

  const attendanceRows = buildAttendanceRows(record.pesertaHadir, 14);
  const formattedTanggalSurat = formatIndonesianDateLong(record.tanggalSurat);
  const formattedHariTanggalRapat = formatIndonesianDateWithDay(record.tanggalRapat);
  const formattedTanggalRapatShort = formatIndonesianDateLong(record.tanggalRapat);

  const photos = [
    record.dokumentasiFotos?.[0] || "/uploads/1787696191215_s6unn.jpg",
    record.dokumentasiFotos?.[1] || "/uploads/1787696199997_8dhfeg.jpg",
    record.dokumentasiFotos?.[2] || "/uploads/1787697365941_nt2cyo.jpg",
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

  const showUndangan = true;
  const showDaftarHadir = true;
  const showDokumentasi = true;
  const showNotulen = true;

  return (
    <div className="official-mutu-desk">
      {/* F4 Desk Container — zero vertical scroll trapping so wheel scroll works everywhere */}
      <div className="official-mutu-book w-full overflow-visible pb-6 print:pb-0">
        <div
          data-testid="rapat-f4-pages-grid"
          className="official-pages-grid flex flex-col items-center gap-7 w-full mx-auto print:block print:w-full"
        >
          {/* =================================================================
              HALAMAN 1: SURAT UNDANGAN PERTEMUAN (F4, Margin 2,5 cm)
          ================================================================= */}
          {showUndangan && (
            <RapatF4Page
              id="rapat-page-1-undangan"
              pageLabel="1"
              isEditable={isDirectEditMode}
            >
              <KopSuratResmi twoLogos={false} />

              {/* Metadata Block: Left (No/Lampiran/Perihal) & Right (Sukabumi, Tanggal / Kepada Yth) */}
              <div className="mt-4 grid grid-cols-12 gap-4 text-[12pt] leading-[1.55]">
                <div className="col-span-6 space-y-1 pt-5">
                  <div className="grid grid-cols-12">
                    <span className="col-span-4">No</span>
                    <span className="col-span-8">: {record.nomorSurat || ""}</span>
                  </div>
                  <div className="grid grid-cols-12">
                    <span className="col-span-4">Lampiran</span>
                    <span className="col-span-8">: {record.lampiranSurat || "1 berkas"}</span>
                  </div>
                  <div className="grid grid-cols-12">
                    <span className="col-span-4">Perihal</span>
                    <span className="col-span-8">: {record.perihalSurat || "Undangan"}</span>
                  </div>
                </div>

                <div className="col-span-6 pl-6 space-y-1">
                  <p>Sukabumi, {formattedTanggalSurat}</p>
                  <p>Kepada Yth.</p>
                  <p className="font-semibold">{record.kepadaYth}</p>
                  <p>Di</p>
                  <p>Sukabumi</p>
                </div>
              </div>

              {/* Body Letter */}
              <div className="mt-10 space-y-4 text-[12pt] leading-[1.65] text-justify">
                <p>Dengan Hormat,</p>
                <p className="indent-10">{record.narasiUndangan}</p>

                <div className="pl-10 space-y-1.5 py-1">
                  <div className="grid grid-cols-12">
                    <span className="col-span-4">Hari/Tanggal</span>
                    <span className="col-span-8">: {formattedHariTanggalRapat}</span>
                  </div>
                  <div className="grid grid-cols-12">
                    <span className="col-span-4">Tempat</span>
                    <span className="col-span-8">: {record.tempatRapat}</span>
                  </div>
                  <div className="grid grid-cols-12">
                    <span className="col-span-4">Waktu</span>
                    <span className="col-span-8">: {record.waktuRapat}</span>
                  </div>
                </div>

                <p className="indent-10">
                  Demikian surat undangan ini kami sampaikan, mengingat pentingnya acara
                  tersebut, diharapkan Bapak/Ibu dapat hadir demi kelancaran kegiatan
                  tersebut. Atas perhatiannya kami ucapkan terimakasih.
                </p>
              </div>

              {/* Signature Block Right Bottom */}
              <div className="mt-16 flex justify-end pr-4 text-[12pt] leading-[1.45]">
                <div className="text-center min-w-[240px]">
                  <p>{record.pengundangJabatan}</p>
                  <p>{record.pengundangKota || "Kota Sukabumi"}</p>
                  <div className="h-20" />
                  <p className="font-bold underline underline-offset-4">
                    {record.pengundangNama}
                  </p>
                </div>
              </div>
            </RapatF4Page>
          )}

          {/* =================================================================
              HALAMAN 2: DAFTAR HADIR PERTEMUAN (14 Baris + Direktur Dr. Deni Purnama)
          ================================================================= */}
          {showDaftarHadir && (
            <RapatF4Page
              id="rapat-page-2-daftar-hadir"
              pageLabel="2"
              isEditable={isDirectEditMode}
            >
              <KopSuratResmi twoLogos />

              <div className="text-center my-2">
                <h2 className="text-[12.5pt] font-bold tracking-wide uppercase">
                  DAFTAR HADIR PERTEMUAN
                </h2>
              </div>

              <div className="space-y-1 text-[11.5pt] mb-3">
                <div className="grid grid-cols-12">
                  <span className="col-span-3">Hari/Tanggal</span>
                  <span className="col-span-9">: {formattedHariTanggalRapat}</span>
                </div>
                <div className="grid grid-cols-12">
                  <span className="col-span-3">Agenda</span>
                  <span className="col-span-9">: {record.judulRapat}</span>
                </div>
              </div>

              {/* 14-Row Official Bordered Table */}
              <table className="w-full border-collapse border border-black text-[11pt]">
                <thead>
                  <tr className="border-b border-black text-center font-bold">
                    <th className="border border-black py-1.5 px-2 w-[42px]">NO</th>
                    <th className="border border-black py-1.5 px-3 w-[36%]">NAMA</th>
                    <th className="border border-black py-1.5 px-3 w-[32%]">UNIT</th>
                    <th className="border border-black py-1.5 px-3">TTD</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceRows.map((row) => (
                    <tr key={row.no} className="h-[34px]">
                      <td className="border border-black px-2 text-center font-medium">
                        {row.nama ? row.no : ""}
                      </td>
                      <td className="border border-black px-3 text-left">{row.nama}</td>
                      <td className="border border-black px-3 text-left">{row.unit}</td>
                      <td className="border border-black px-2.5 py-1 align-top">
                        <div
                          className={`text-[10pt] font-semibold leading-none ${
                            row.zigZagSide === "left"
                              ? "text-left pl-1"
                              : "text-center pl-8"
                          }`}
                        >
                          {row.no}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Director Signature Block Bottom Right */}
              <div className="mt-5 flex justify-end pr-2 text-[11.5pt] leading-[1.35]">
                <div className="text-center min-w-[270px]">
                  <p className="font-semibold uppercase">
                    {record.direkturJabatan || "DIREKTUR UOBK RSUD AL-MULK"}
                  </p>
                  <p className="font-semibold uppercase">
                    {record.direkturKota || "KOTA SUKABUMI"}
                  </p>
                  <div className="h-16" />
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
            </RapatF4Page>
          )}

          {/* =================================================================
              HALAMAN 3: DOKUMENTASI PERTEMUAN (3 FOTO VERTIKAL)
          ================================================================= */}
          {showDokumentasi && (
            <RapatF4Page
              id="rapat-page-3-dokumentasi"
              pageLabel="3"
              isEditable={isDirectEditMode}
            >
              <div className="mb-4">
                <h2 className="text-[12.5pt] font-semibold text-black">
                  Dokumentasi Pertemuan {record.judulRapat}
                </h2>
              </div>

              <div className="flex flex-col gap-5 items-start">
                {photos.map((photoSrc, idx) => (
                  <div
                    key={idx}
                    className="relative group w-[132mm] h-[78mm] border border-slate-300 bg-slate-100 overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoSrc}
                      alt={`Dokumentasi Pertemuan ${idx + 1}`}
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
          )}

          {/* =================================================================
              HALAMAN 4: NOTULEN PERTEMUAN — BAGIAN 1 (TABEL 2 KOLOM KHAS RSUD AL-MULK)
          ================================================================= */}
          {showNotulen && (
            <RapatF4Page
              id="rapat-page-4-notulen-1"
              pageLabel="4"
              isEditable={isDirectEditMode}
            >
              <KopSuratResmi twoLogos />

              <table className="w-full border-collapse border border-black text-[11.5pt] leading-[1.5]">
                <tbody>
                  {/* Row 1: Notulen Pertemuan + Tanggal/Waktu */}
                  <tr>
                    <td
                      rowSpan={2}
                      className="border border-black p-3 align-top font-medium w-[27%]"
                    >
                      Notulen Pertemuan
                    </td>
                    <td colSpan={2} className="border border-black p-3 font-semibold">
                      {record.judulRapat}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-black px-3 py-2 w-[38%]">
                      Tanggal: {formattedTanggalRapatShort}
                    </td>
                    <td className="border border-black px-3 py-2">
                      {record.waktuRapat.replace(/^Pukul\s+/i, "")}
                    </td>
                  </tr>

                  {/* Row 2: Susunan Acara */}
                  <tr>
                    <td className="border border-black p-3 align-top font-medium">
                      Susunan Acara
                    </td>
                    <td
                      colSpan={2}
                      className="border border-black p-3 whitespace-pre-line min-h-[120px]"
                    >
                      {record.susunanAcara}
                    </td>
                  </tr>

                  {/* Row 3: Notulen Sebelumnya */}
                  <tr>
                    <td className="border border-black p-3 align-top font-medium">
                      Notulen Sebelumnya
                    </td>
                    <td colSpan={2} className="border border-black p-3 whitespace-pre-line">
                      {record.notulenSebelumnya || "-"}
                    </td>
                  </tr>

                  {/* Row 4: Pembahasan Utama */}
                  <tr className="h-[145mm]">
                    <td className="border border-black p-3 align-top font-medium">
                      Pembahasan
                    </td>
                    <td
                      colSpan={2}
                      className="border border-black p-3.5 align-top whitespace-pre-line leading-[1.6]"
                    >
                      {record.pembahasanHalaman1}
                    </td>
                  </tr>
                </tbody>
              </table>
            </RapatF4Page>
          )}

          {/* =================================================================
              HALAMAN 5: NOTULEN PERTEMUAN — LANJUTAN & REKOMENDASI + TTD
          ================================================================= */}
          {showNotulen && (
            <RapatF4Page
              id="rapat-page-5-notulen-2"
              pageLabel="5"
              isEditable={isDirectEditMode}
            >
              <KopSuratResmi twoLogos />

              <table className="w-full border-collapse border border-black text-[11.5pt] leading-[1.5]">
                <tbody>
                  {/* Continuation of Pembahasan */}
                  <tr className="h-[88mm]">
                    <td className="border border-black p-3 align-top font-medium w-[27%]">
                      {/* Empty left column matching Page 5 of the official PDF */}
                    </td>
                    <td className="border border-black p-3.5 align-top whitespace-pre-line leading-[1.6]">
                      {record.pembahasanHalaman2 || "-"}
                    </td>
                  </tr>

                  {/* Rekomendasi */}
                  <tr className="h-[96mm]">
                    <td className="border border-black p-3 align-top font-medium w-[27%]">
                      Rekomendasi
                    </td>
                    <td className="border border-black p-3.5 align-top whitespace-pre-line leading-[1.6]">
                      {record.rekomendasi}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Dual Signature Block Below Table: Pimpinan Pertemuan (Left) & Notulen (Right) */}
              <div className="mt-7 grid grid-cols-2 gap-8 text-[11.5pt] px-6">
                <div className="text-center">
                  <p className="font-medium">Pimpinan Pertemuan</p>
                  <div className="h-16" />
                  <p className="font-bold border-b border-dotted border-black inline-block min-w-[190px] pb-0.5">
                    {record.pimpinanPertemuanNama}
                  </p>
                </div>

                <div className="text-center">
                  <p className="font-medium">Notulen</p>
                  <div className="h-16" />
                  <p className="font-bold border-b border-dotted border-black inline-block min-w-[190px] pb-0.5">
                    {record.notulisNama}
                  </p>
                </div>
              </div>
            </RapatF4Page>
          )}
        </div>
      </div>
    </div>
  );
}
