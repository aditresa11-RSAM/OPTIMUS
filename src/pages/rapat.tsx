import React, { useState, useEffect, useMemo, useRef } from "react";
import Head from "next/head";
import {
  Plus,
  FileText,
  Users,
  Calendar,
  CheckCircle2,
  Edit3,
  Trash2,
  Printer,
  Sparkles,
  Upload,
  Save,
  X,
  Building2,
  Clock,
  MapPin,
  Presentation,
  ClipboardList,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { supabase } from "@/lib/supabase";
import {
  adaptMasterProfileFromDb,
  mapDbInputsToMutuPayloads,
} from "@/lib/mutuSync";
import {
  buildPeriodMeta,
  buildOfficialReportModel,
} from "@/components/laporan/laporanAggregation";
import {
  DEFAULT_RAWAT_INAP_STATS,
  RawatInapStatItem,
} from "@/components/laporan/RiskRegisterDefaults";
import OfficialRapatDocument from "@/components/rapat/OfficialRapatDocument";
import RapatPresentationDeck, {
  RapatPresentationPeriodFilter,
} from "@/components/rapat/RapatPresentationDeck";
import { buildRapatPresentationDeck } from "@/components/rapat/rapatPresentationBuilder";
import {
  RapatKoordinasiRecord,
  RapatAttendeeItem,
  KategoriRapatMutu,
  DEFAULT_DIREKTUR_NAME,
  DEFAULT_DIREKTUR_NIP,
  DEFAULT_PESERTA_UNDANGAN_RSUD,
  SEED_RAPAT_RECORDS,
  formatIndonesianDateWithDay,
} from "@/components/rapat/rapatUtils";

const STORAGE_KEY = "optimus_rapat_koordinasi_v1";

const KATEGORI_OPTIONS: KategoriRapatMutu[] = [
  "Triwulan",
  "Semester",
  "Tahunan",
  "Koordinasi Komite & Tim",
  "Evaluasi PIC Data",
  "Insidentil / IKP",
];

function createBlankRapatRecord(): RapatKoordinasiRecord {
  const todayIso = new Date().toISOString().slice(0, 10);
  return {
    id: `rapat-${Date.now()}`,
    kategoriRapat: "Triwulan",
    judulRapat: "Rapat evaluasi capaian mutu dan keselamatan pasien",
    nomorSurat: "010/MUTU/RSAM/IX/2026",
    klasifikasiSurat: "Biasa",
    lampiranSurat: "1 berkas",
    perihalSurat: "Rapat evaluasi capaian mutu dan keselamatan pasien",
    tanggalSurat: todayIso,
    kepadaYth: "Nama-nama terlampir",
    tujuanTempat: "Tempat",
    narasiUndangan:
      "Sehubungan dengan akan dilaksanakannya rapat evaluasi capaian mutu di lingkungan UOBK RSUD Al-Mulk, untuk itu kami mengundang untuk hadir dalam agenda rapat tersebut yang akan dilaksanakan pada:",
    tanggalRapat: todayIso,
    tempatRapat: "Ruang pertemuan Gd Baru Lt. 2",
    waktuRapat: "09:00 WIB s/d selesai",
    acaraRapat: "Rapat evaluasi capaian mutu dan keselamatan pasien",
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
    notulenSebelumnya: "-",
    pembahasanHalaman1:
      "1. Evaluasi Capaian Indikator Nasional Mutu (INM) periode berjalan.\n2. Evaluasi Capaian Indikator Mutu Prioritas Rumah Sakit (IMP-RS).\n3. Evaluasi Indikator Manajemen Risiko & IMP-Unit.",
    pembahasanHalaman2:
      "4. Evaluasi Pelaporan Insiden Keselamatan Pasien (IKP) dan Survei Budaya Keselamatan Pasien.\n5. Validasi ketepatan waktu pelaporan data unit pada aplikasi OPTIMUS.",
    rekomendasi:
      "1. Pelaksanaan tindak lanjut PDSA untuk indikator mutu yang belum mencapai target.\n2. Supervisi berkala kepatuhan SOP pelayanan dan ketepatan penginputan data oleh PIC Data.",
    daftarUndangan: DEFAULT_PESERTA_UNDANGAN_RSUD.map((u) => ({ ...u })),
    pesertaHadir: [
      { id: "att-1", nama: DEFAULT_DIREKTUR_NAME, unit: "Direktur UOBK RSUD Al-Mulk" },
      { id: "att-2", nama: "dr. Chrysman Andreria Hatulely", unit: "Ketua Tim Mutu" },
      { id: "att-3", nama: "Wiwin Kusmiati, S.ST", unit: "Tim Peningkatan Mutu" },
      { id: "att-4", nama: "Adi Tresa Purnama, A.M.Kep", unit: "Sekretaris Tim Mutu" },
      { id: "att-5", nama: "Giandeno Arianda, S.K.M", unit: "Ketua Tim Manajemen Risiko" },
      { id: "att-6", nama: "Yulia Pratiwi, A.Md.Kep", unit: "Tim Keselamatan Pasien & Notulis" },
      { id: "att-7", nama: "dr. Nurul Iman", unit: "Ketua PPI" },
    ],
    dokumentasiFotos: [
      "/uploads/1787696191215_s6unn.jpg",
      "/uploads/1787696199997_8dhfeg.jpg",
    ],
    statusRtl: "Selesai",
    createdAt: new Date().toISOString(),
  };
}

export default function RapatKoordinasiPage() {
  const dataMutuList = useStore((state) => state.dataMutuList);
  const setDataMutuList = useStore((state) => state.setDataMutuList);
  const indicatorProfiles = useStore((state) => state.indicatorProfiles);
  const setIndicatorProfiles = useStore((state) => state.setIndicatorProfiles);

  const [records, setRecords] = useState<RapatKoordinasiRecord[]>(SEED_RAPAT_RECORDS);
  const [selectedId, setSelectedId] = useState<string>(SEED_RAPAT_RECORDS[0].id);
  const [activeSheet, setActiveSheet] = useState<"rekap" | "uman" | "pptx">("rekap");
  const [showFormModal, setShowFormModal] = useState<boolean>(false);
  const [editingDraft, setEditingDraft] = useState<RapatKoordinasiRecord | null>(null);
  const [saveToast, setSaveToast] = useState<string>("");

  // Period & Comparison filter for PowerPoint presentation (synced with Dashboard & all OPTIMUS mutu inputs)
  const [periodFilter, setPeriodFilter] = useState<RapatPresentationPeriodFilter>(() => {
    const now = new Date();
    const q = Math.floor(now.getMonth() / 3) + 1;
    const yr = now.getFullYear();
    return {
      periode: "Triwulan",
      bulan: String(now.getMonth()),
      triwulan: String(q),
      semester: q <= 2 ? "1" : "2",
      tahun: String(yr),
      compareTahun: String(yr - 1),
      compareBulan: String(now.getMonth()),
      compareTriwulan: String(q),
      compareSemester: q <= 2 ? "1" : "2",
    };
  });

  const hasUserChangedPeriodRef = useRef<boolean>(false);
  const handleChangePeriodFilter = (next: RapatPresentationPeriodFilter) => {
    hasUserChangedPeriodRef.current = true;
    setPeriodFilter(next);
  };

  const [liveRiskRecords, setLiveRiskRecords] = useState<Record<string, unknown>[]>([]);
  const [surveiBudayaRows, setSurveiBudayaRows] = useState<Record<string, unknown>[]>([]);
  const [rawatInapStats, setRawatInapStats] = useState<RawatInapStatItem[]>(
    DEFAULT_RAWAT_INAP_STATS,
  );
  const [isSyncingMutu, setIsSyncingMutu] = useState<boolean>(false);

  // Load saved records from localStorage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const normalized = parsed.map((rec: RapatKoordinasiRecord) => ({
              ...rec,
              tempatRapat: rec.tempatRapat
                ? rec.tempatRapat.replace(/Pertemuan/gi, "Rapat")
                : "Ruang Rapat Lantai 2",
              narasiUndangan: rec.narasiUndangan
                ? rec.narasiUndangan
                    .replace(/rapat koordinasi\s*\/\s*pertemuan berkala/gi, "rapat koordinasi berkala")
                    .replace(/pertemuan/gi, "rapat")
                : rec.narasiUndangan,
              direkturNama:
                !rec.direkturNama || rec.direkturNama.toUpperCase().includes("MUNIFAH")
                  ? DEFAULT_DIREKTUR_NAME
                  : rec.direkturNama,
              direkturNip:
                !rec.direkturNip || rec.direkturNip.includes("19700210")
                  ? DEFAULT_DIREKTUR_NIP
                  : rec.direkturNip,
            }));
            setRecords(normalized);
            setSelectedId(normalized[0].id);
          }
        }
      } catch (e) {
        console.warn("Failed reading rapat records from storage:", e);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Load live mutu inputs, profiles, risk register, and safety culture from Supabase
  useEffect(() => {
    let active = true;
    const syncMutuData = async () => {
      try {
        setIsSyncingMutu(true);
        const [profRes, inpRes, riskRes, survRes] = await Promise.all([
          supabase.from("master_indikator").select("*").order("created_at", { ascending: true }),
          supabase.from("indicator_inputs").select("*").order("created_at", { ascending: true }),
          supabase.from("manajemen_risiko").select("*"),
          supabase.from("survei_budaya").select("*"),
        ]);

        if (!active) return;

        let activeProfiles = useStore.getState().indicatorProfiles;
        if (Array.isArray(profRes.data) && profRes.data.length > 0) {
          activeProfiles = profRes.data.map(adaptMasterProfileFromDb);
          setIndicatorProfiles(activeProfiles);
        }

        if (Array.isArray(inpRes.data)) {
          const mapped = mapDbInputsToMutuPayloads(inpRes.data, activeProfiles);
          setDataMutuList(mapped);

          // If user has not manually chosen a period yet and current quarter has no inputs,
          // default once to the latest quarter that actually has inputted quality data.
          if (!hasUserChangedPeriodRef.current && mapped.length > 0) {
            const validDates = mapped
              .map((m) => String(m.tanggal || "").slice(0, 10))
              .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
              .sort();
            const latestIso = validDates[validDates.length - 1];
            if (latestIso) {
              const yr = Number(latestIso.slice(0, 4));
              const mo = Number(latestIso.slice(5, 7)) - 1;
              const latestQ = Math.floor(mo / 3) + 1;
              setPeriodFilter((prev) => {
                if (hasUserChangedPeriodRef.current) return prev;
                const prevYr = Number(prev.tahun);
                const prevQ = Number(prev.triwulan);
                const hasDataInPrevQ = validDates.some((d) => {
                  const dy = Number(d.slice(0, 4));
                  const dq = Math.floor((Number(d.slice(5, 7)) - 1) / 3) + 1;
                  return dy === prevYr && dq === prevQ;
                });
                if (hasDataInPrevQ) return prev;
                return {
                  ...prev,
                  periode: "Triwulan",
                  bulan: String(mo),
                  triwulan: String(latestQ),
                  semester: latestQ <= 2 ? "1" : "2",
                  tahun: String(yr),
                  compareTahun: String(yr - 1),
                  compareBulan: String(mo),
                  compareTriwulan: String(latestQ),
                  compareSemester: latestQ <= 2 ? "1" : "2",
                };
              });
            }
          }
        }

        if (Array.isArray(riskRes.data)) {
          setLiveRiskRecords(riskRes.data as Record<string, unknown>[]);
        }
        if (Array.isArray(survRes.data)) {
          setSurveiBudayaRows(survRes.data as Record<string, unknown>[]);
        }
      } catch (err) {
        console.warn("Failed syncing mutu data for rapat presentation:", err);
      } finally {
        if (active) setIsSyncingMutu(false);
      }
    };

    const timer = window.setTimeout(() => {
      void syncMutuData();
    }, 0);

    const realtimeChannel = supabase
      .channel("rapat-realtime-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "indicator_inputs" },
        () => {
          void syncMutuData();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "master_indikator" },
        () => {
          void syncMutuData();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "manajemen_risiko" },
        () => {
          void syncMutuData();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "survei_budaya" },
        () => {
          void syncMutuData();
        },
      )
      .subscribe();

    return () => {
      active = false;
      window.clearTimeout(timer);
      supabase.removeChannel(realtimeChannel);
    };
  }, [setDataMutuList, setIndicatorProfiles]);

  const periodMeta = useMemo(
    () => buildPeriodMeta(periodFilter),
    [periodFilter],
  );

  // Load period-specific Rawat Inap efficiency stats if saved in settings
  useEffect(() => {
    let active = true;
    const fetchRanap = async () => {
      try {
        const ranapRes = await supabase
          .from("settings")
          .select("*")
          .eq("key", `rawat_inap_stats_${periodMeta.periodKey}`);
        if (!active) return;
        if (Array.isArray(ranapRes.data) && ranapRes.data[0]?.value) {
          setRawatInapStats(JSON.parse(ranapRes.data[0].value));
        } else {
          setRawatInapStats(DEFAULT_RAWAT_INAP_STATS);
        }
      } catch {
        if (active) setRawatInapStats(DEFAULT_RAWAT_INAP_STATS);
      }
    };
    void fetchRanap();
    return () => {
      active = false;
    };
  }, [periodMeta.periodKey]);

  const persistRecords = (nextRecords: RapatKoordinasiRecord[]) => {
    setRecords(nextRecords);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRecords));
    } catch (e) {
      console.warn("Failed saving rapat records to localStorage:", e);
    }
  };

  const activeRecord = useMemo(
    () => records.find((r) => r.id === selectedId) || records[0] || SEED_RAPAT_RECORDS[0],
    [records, selectedId],
  );

  const reportModel = useMemo(
    () =>
      buildOfficialReportModel({
        period: periodMeta,
        dataMutuList,
        indicatorProfiles,
        rawatInapStats,
        liveRiskRecords,
        surveiBudayaRows,
        aiNarratives: {},
      }),
    [
      periodMeta,
      dataMutuList,
      indicatorProfiles,
      rawatInapStats,
      liveRiskRecords,
      surveiBudayaRows,
    ],
  );

  const presentationDeck = useMemo(
    () =>
      buildRapatPresentationDeck({
        reportModel,
        rapatRecord: activeRecord,
        dataMutuList,
        indicatorProfiles,
        comparePeriod: {
          periode: periodFilter.periode,
          bulan: periodFilter.compareBulan,
          triwulan: periodFilter.compareTriwulan,
          semester: periodFilter.compareSemester,
          tahun: periodFilter.compareTahun,
        },
      }),
    [reportModel, activeRecord, dataMutuList, indicatorProfiles, periodFilter],
  );

  const handleOpenNewForm = () => {
    setEditingDraft(createBlankRapatRecord());
    setShowFormModal(true);
  };

  const handleOpenEditForm = (rec: RapatKoordinasiRecord) => {
    setEditingDraft({
      ...rec,
      klasifikasiSurat: rec.klasifikasiSurat || "Biasa",
      tujuanTempat: rec.tujuanTempat || "Tempat",
      acaraRapat: rec.acaraRapat || rec.perihalSurat || rec.judulRapat,
      pengundangNip: rec.pengundangNip ?? "",
      pimpinanPertemuanNip: rec.pimpinanPertemuanNip ?? "",
      notulisNip: rec.notulisNip ?? "",
      daftarUndangan: (rec.daftarUndangan || []).map((u) => ({ ...u })),
      pesertaHadir: rec.pesertaHadir.map((p) => ({ ...p })),
      dokumentasiFotos: [...(rec.dokumentasiFotos || [])],
    });
    setShowFormModal(true);
  };

  const handleDeleteRecord = (id: string) => {
    const remaining = records.filter((r) => r.id !== id);
    const safeNext = remaining.length > 0 ? remaining : SEED_RAPAT_RECORDS;
    persistRecords(safeNext);
    if (selectedId === id) {
      setSelectedId(safeNext[0].id);
    }
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDraft) return;
    const exists = records.some((r) => r.id === editingDraft.id);
    const next = exists
      ? records.map((r) => (r.id === editingDraft.id ? editingDraft : r))
      : [editingDraft, ...records];
    persistRecords(next);
    setSelectedId(editingDraft.id);
    setShowFormModal(false);
    setSaveToast("Berkas Rapat & Notulensi F4 berhasil disimpan!");
    setTimeout(() => setSaveToast(""), 3500);
  };

  const handleUpdateActivePhoto = (slotIndex: number, dataUrl: string) => {
    const nextPhotos = [
      activeRecord.dokumentasiFotos?.[0] || "/uploads/1787696191215_s6unn.jpg",
      activeRecord.dokumentasiFotos?.[1] || "/uploads/1787696199997_8dhfeg.jpg",
      activeRecord.dokumentasiFotos?.[2] || "/uploads/1787697365941_nt2cyo.jpg",
    ];
    nextPhotos[slotIndex] = dataUrl;
    const updatedRecord: RapatKoordinasiRecord = {
      ...activeRecord,
      dokumentasiFotos: nextPhotos,
    };
    const next = records.map((r) => (r.id === activeRecord.id ? updatedRecord : r));
    persistRecords(next);
  };

  const handleAutoPullMutuSummary = () => {
    if (!editingDraft) return;
    const periodLabel = reportModel.period.shortPeriodTitle || reportModel.period.periodKey;
    const inmUnmet = reportModel.inmList.filter((i) => i.isMet === false && i.currYearAvg !== null);
    const impRsUnmet = reportModel.impRsList.filter((i) => i.isMet === false && i.avgValue !== null);
    const impUnitUnmet = reportModel.impUnitRows.filter((i) => i.isMet === false);
    const ikpT = reportModel.ikp.totals;

    const pembahasan1 = [
      `1. Capaian INM (${periodLabel}) yang belum tercapai (${inmUnmet.length} dari ${reportModel.inmList.length}):`,
      inmUnmet.length > 0
        ? inmUnmet.map((i) => `   - ${i.title} (${i.currYearAvg}% / target ${i.targetText})`).join("\n")
        : "   - Seluruh indikator INM yang terukur telah mencapai target standar.",
      "",
      `2. Capaian IMP-RS (${periodLabel}) yang belum tercapai (${impRsUnmet.length} dari ${reportModel.impRsList.length}):`,
      impRsUnmet.length > 0
        ? impRsUnmet.map((i) => `   - ${i.indicatorTitle} (${i.avgValue}% / target ${i.targetText})`).join("\n")
        : "   - Seluruh indikator IMP-RS yang terukur telah mencapai target.",
      "",
      `3. Indikator Manajemen Risiko (${reportModel.priorityRisks.length} profil risiko prioritas unit RSUD Al-Mulk).`,
    ].join("\n");

    const pembahasan2 = [
      `4. Capaian IMP-Unit yang belum tercapai (${impUnitUnmet.length} dari ${reportModel.impUnitRows.length} indikator):`,
      impUnitUnmet.length > 0
        ? impUnitUnmet
            .slice(0, 12)
            .map((i) => `   - ${i.title} (${i.capaianText} / target ${i.standar})`)
            .join("\n")
        : "   - Seluruh indikator IMP-Unit yang terukur mencapai target.",
      "",
      `5. Insiden Keselamatan Pasien (${periodLabel}) — Total ${ikpT.total} laporan:`,
      `   - Jenis KNC : ${ikpT.knc}`,
      `   - Jenis KTC : ${ikpT.ktc}`,
      `   - Jenis KTD : ${ikpT.ktd}`,
      `   - Jenis KPC : ${ikpT.kpc}`,
      `   - Sentinel  : ${ikpT.sentinel}`,
    ].join("\n");

    setEditingDraft({
      ...editingDraft,
      pembahasanHalaman1: pembahasan1,
      pembahasanHalaman2: pembahasan2,
    });
  };

  return (
    <div className="w-full max-w-full flex flex-col min-h-[calc(100vh-140px)] mb-20 space-y-6">
      <Head>
        <title>Rapat &amp; Koordinasi Mutu (Berkas F4 Akreditasi) - OPTIMUS</title>
      </Head>

      {/* HERO BANNER (Hidden on Print) */}
      <div className="no-print relative pt-0 group">
        <div className="bg-white rounded-3xl border border-emerald-200/60 drop-shadow-card p-4 sm:p-5 md:py-5 md:px-6 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-4 min-h-[152px] sm:min-h-[162px]">
          <div className="absolute top-0 left-8 right-8 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent pointer-events-none" />

          <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-[55%] xl:w-[50%] pointer-events-none z-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/uploads/hospital_background_3d.png?v=3"
              alt="Gedung RSUD Al-Mulk 3D"
              decoding="async"
              className="w-full h-full object-cover object-[center_35%] opacity-100 select-none"
            />
          </div>

          <div className="relative z-10 flex items-start gap-3.5 md:gap-4 flex-1 min-w-0 w-full lg:max-w-[62%]">
            <div className="w-1.5 self-stretch bg-[#10a37f] rounded-full shrink-0 shadow-[0_0_12px_rgba(16,163,127,0.4)]" />

            <div className="space-y-1.5 sm:space-y-2 min-w-0">
              <h1 className="text-2xl sm:text-3xl md:text-[31px] font-extrabold text-[#10a37f] tracking-tight leading-tight">
                Rapat &amp; Koordinasi Mutu
              </h1>
              <p className="text-xs sm:text-[13px] md:text-sm font-bold text-slate-800 leading-snug pt-0.5">
                Pengelolaan Rapat Berkala, Dokumentasi, dan Penyusunan Berkas Akreditasi Rumah Sakit
              </p>
              <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed max-w-2xl">
                Platform terintegrasi untuk pengelolaan administrasi rapat Tim Mutu, meliputi penyusunan surat undangan, daftar hadir, dokumentasi foto kegiatan, notulen rapat, serta rekomendasi dan tindak lanjut
              </p>
            </div>
          </div>

          <div className="hidden lg:block w-[320px] xl:w-[370px] shrink-0" />
        </div>

        <div className="relative lg:absolute lg:bottom-[1px] lg:right-5 xl:right-8 z-20 flex justify-center lg:justify-end mt-2 lg:mt-0 pointer-events-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/uploads/rapat_character_popout.png?v=4"
            alt="Tim Rapat & Koordinasi Komite Mutu RSUD Al-Mulk"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-[150px] sm:h-[168px] lg:h-[180px] xl:h-[188px] w-auto object-contain object-bottom origin-bottom select-none"
          />
        </div>
      </div>

      {saveToast && (
        <div className="no-print p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-extrabold flex items-center gap-2.5 shadow-xs">
          <CheckCircle2 size={17} className="text-emerald-600 shrink-0" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* 3-SHEET NAVIGATION BAR (Hidden on Print) */}
      <div className="no-print flex flex-col xl:flex-row xl:items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200/80 p-2.5 drop-shadow-card">
        <div
          role="tablist"
          aria-label="Pilih Sheet Rapat dan Koordinasi"
          className="inline-flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSheet === "rekap"}
            data-testid="rapat-sheet-rekap"
            onClick={() => setActiveSheet("rekap")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
              activeSheet === "rekap"
                ? "bg-[#10a37f] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <ClipboardList size={15} />
            <span>Daftar Rekapitulasi Rapat</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-black tabular-nums ${
                activeSheet === "rekap"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {records.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSheet === "uman"}
            data-testid="rapat-sheet-uman"
            onClick={() => setActiveSheet("uman")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
              activeSheet === "uman"
                ? "bg-[#10a37f] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <FileText size={15} />
            <span>Berkas UMAN &amp; Notulen</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSheet === "pptx"}
            data-testid="rapat-sheet-pptx"
            onClick={() => setActiveSheet("pptx")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
              activeSheet === "pptx"
                ? "bg-[#10a37f] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Presentation size={15} />
            <span>PowerPoint</span>
          </button>
        </div>

        <div className="flex items-center gap-2 px-2 min-w-0">
          <span className="text-[11px] font-bold text-slate-500 shrink-0">Rapat Aktif:</span>
          {records.length > 1 ? (
            <select
              aria-label="Pilih Rapat Aktif"
              data-testid="active-rapat-selector"
              value={activeRecord.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="max-w-[320px] truncate px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white text-[11px] font-bold text-slate-800 outline-none focus:border-[#10a37f] cursor-pointer"
            >
              {records.map((rec, idx) => (
                <option key={rec.id} value={rec.id}>
                  {idx + 1}. {rec.judulRapat}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-[11px] font-bold text-slate-800 truncate max-w-[300px]">
              {activeRecord.judulRapat}
            </span>
          )}
        </div>
      </div>

      {/* SHEET 1: DAFTAR REKAPITULASI RAPAT (Default Initial View) */}
      {activeSheet === "rekap" && (
        <div
          data-testid="rapat-panel-rekap"
          className="no-print bg-white rounded-3xl border border-slate-200/80 drop-shadow-card p-5 md:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg md:text-xl font-extrabold text-slate-900">
                Daftar Rekapitulasi Rapat Komite Mutu
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                data-testid="add-new-rapat-btn"
                onClick={handleOpenNewForm}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#10a37f] hover:bg-[#0e8f6e] text-white text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
              >
                Buat Berkas Rapat Baru
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-300 text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-900 font-extrabold uppercase">
                  <th className="border border-slate-300 py-3 px-3 text-center w-12">No</th>
                  <th className="border border-slate-300 py-3 px-3 text-center w-36">
                    Kategori
                  </th>
                  <th className="border border-slate-300 py-3 px-3 text-center">
                    Agenda / Judul Rapat
                  </th>
                  <th className="border border-slate-300 py-3 px-3 text-center w-44">
                    Hari / Tanggal
                  </th>
                  <th className="border border-slate-300 py-3 px-3 text-center w-40">
                    Pimpinan &amp; Notulen
                  </th>
                  <th className="border border-slate-300 py-3 px-3 text-center w-24">
                    Peserta
                  </th>
                  <th className="border border-slate-300 py-3 px-3 text-center w-44">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec, idx) => {
                  const isSelected = rec.id === activeRecord.id;
                  return (
                    <tr
                      key={rec.id}
                      onClick={() => setSelectedId(rec.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-emerald-50/80 font-semibold"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="border border-slate-300 py-3 px-3 text-center font-bold text-slate-700">
                        {idx + 1}
                      </td>
                      <td className="border border-slate-300 py-3 px-3 text-center">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-emerald-100/80 text-emerald-900 font-extrabold text-[11px] border border-emerald-200">
                          {rec.kategoriRapat}
                        </span>
                      </td>
                      <td className="border border-slate-300 py-3 px-3 text-left font-bold text-slate-900">
                        {rec.judulRapat}
                        <span className="block text-[11px] text-slate-500 font-normal mt-0.5">
                          Tempat: {rec.tempatRapat} • {rec.waktuRapat}
                        </span>
                      </td>
                      <td className="border border-slate-300 py-3 px-3 text-center font-semibold text-slate-700">
                        {formatIndonesianDateWithDay(rec.tanggalRapat)}
                      </td>
                      <td className="border border-slate-300 py-3 px-3 text-center text-slate-700">
                        <span className="font-bold block">{rec.pimpinanPertemuanNama}</span>
                        <span className="text-[11px] text-slate-500">
                          Notulen: {rec.notulisNama}
                        </span>
                      </td>
                      <td className="border border-slate-300 py-3 px-3 text-center font-bold text-emerald-700">
                        {rec.pesertaHadir.filter((p) => p.nama.trim()).length} Orang
                      </td>
                      <td
                        className="border border-slate-300 py-3 px-3 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(rec.id);
                              setActiveSheet("uman");
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-[#10a37f] text-white hover:bg-[#0e8f6e]"
                                : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                            }`}
                            title="Buka Berkas UMAN & Notulen (F4)"
                          >
                            Buka UMAN
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(rec.id);
                              setActiveSheet("pptx");
                            }}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition-colors cursor-pointer"
                            title="Buka Sheet PowerPoint"
                            aria-label={`Buka PowerPoint untuk ${rec.judulRapat}`}
                          >
                            <Presentation size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditForm(rec)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition-colors cursor-pointer"
                            title="Edit Berkas Rapat"
                            aria-label={`Edit berkas ${rec.judulRapat}`}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(rec.id);
                              setActiveSheet("uman");
                              window.setTimeout(() => window.print(), 140);
                            }}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition-colors cursor-pointer"
                            title="Cetak / Simpan PDF (F4)"
                            aria-label={`Cetak Berkas F4 untuk ${rec.judulRapat}`}
                          >
                            <Printer size={14} />
                          </button>
                          {records.length > 1 && (
                            <button
                              type="button"
                              data-confirm-delete="true"
                              data-confirm-label={rec.judulRapat}
                              onClick={() => handleDeleteRecord(rec.id)}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                              title={`Hapus berkas ${rec.judulRapat}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SHEET 2: BERKAS UMAN & NOTULEN (F4) */}
      {activeSheet === "uman" && (
        <div data-testid="rapat-panel-uman" className="space-y-4">
          <div className="no-print bg-white rounded-2xl border border-slate-200/80 drop-shadow-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-slate-900 truncate">
                Format Resmi UMAN &amp; Notulen UOBK RSUD Al-Mulk (Ukuran F4)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenNewForm}
                className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold transition-colors cursor-pointer"
              >
                Buat Berkas Baru
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10a37f] hover:bg-[#0e8f6e] text-white text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
              >
                <Printer size={14} />
                Cetak / Simpan PDF (F4)
              </button>
            </div>
          </div>

          <OfficialRapatDocument
            record={activeRecord}
            onUpdatePhoto={handleUpdateActivePhoto}
          />
        </div>
      )}

      {/* SHEET 3: POWERPOINT */}
      {activeSheet === "pptx" && (
        <div data-testid="rapat-panel-pptx">
          <RapatPresentationDeck
            deck={presentationDeck}
            periodFilter={periodFilter}
            onChangePeriodFilter={handleChangePeriodFilter}
            isSyncingData={isSyncingMutu}
          />
        </div>
      )}

      {/* MODAL FORM INPUT / EDIT RAPAT & NOTULENSI */}
      {showFormModal && editingDraft && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-[#10a37f] px-6 py-4 flex items-center justify-between text-white shrink-0">
              <div>
                <h3 className="font-extrabold text-base md:text-lg tracking-wide">
                  Form Input &amp; Edit Berkas Rapat Komite Mutu (Format Resmi F4 UOBK RSUD Al-Mulk)
                </h3>
                <p className="text-xs text-emerald-100 font-medium">
                  Menyusun berkas UMAN resmi: Surat Undangan, Lampiran Daftar Peserta Undangan, Daftar Hadir 25 Baris, Notulen Pertemuan (Hal. 1–2), dan Dokumentasi Kegiatan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <form
              onSubmit={handleSaveDraft}
              className="p-6 overflow-y-auto space-y-6 flex-1"
            >
              {/* SECTION 1: IDENTITAS RAPAT & SURAT UNDANGAN (HALAMAN 1) */}
              <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 flex items-center gap-2">
                  <Calendar size={15} className="text-emerald-600" />
                  1. Identitas Rapat &amp; Surat Undangan (Halaman 1)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kategori Rapat
                    </label>
                    <select
                      value={editingDraft.kategoriRapat}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          kategoriRapat: e.target.value as KategoriRapatMutu,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800"
                    >
                      {KATEGORI_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Agenda / Judul Rapat *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingDraft.judulRapat}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, judulRapat: e.target.value })
                      }
                      placeholder="Contoh: Rapat Koordinasi Komite Mutu & Tim PPI"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nomor Surat Undangan
                    </label>
                    <input
                      type="text"
                      value={editingDraft.nomorSurat}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, nomorSurat: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Klasifikasi Surat
                    </label>
                    <input
                      type="text"
                      value={editingDraft.klasifikasiSurat || "Biasa"}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, klasifikasiSurat: e.target.value })
                      }
                      placeholder="Biasa"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tanggal Surat Undangan
                    </label>
                    <input
                      type="date"
                      value={editingDraft.tanggalSurat}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          tanggalSurat: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Perihal Surat &amp; Acara Rapat
                    </label>
                    <input
                      type="text"
                      value={editingDraft.perihalSurat}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          perihalSurat: e.target.value,
                          acaraRapat: e.target.value,
                        })
                      }
                      placeholder="Contoh: Rapat evaluasi capaian mutu semester 1 dan sosialisasi survey budaya"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kepada Yth. / Di Tempat
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={editingDraft.kepadaYth}
                        onChange={(e) =>
                          setEditingDraft({ ...editingDraft, kepadaYth: e.target.value })
                        }
                        placeholder="Nama-nama terlampir"
                        className="col-span-2 px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                      />
                      <input
                        type="text"
                        value={editingDraft.tujuanTempat || "Tempat"}
                        onChange={(e) =>
                          setEditingDraft({ ...editingDraft, tujuanTempat: e.target.value })
                        }
                        placeholder="Tempat"
                        className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tanggal Pelaksanaan Rapat
                    </label>
                    <input
                      type="date"
                      value={editingDraft.tanggalRapat}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          tanggalRapat: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tempat Rapat
                    </label>
                    <input
                      type="text"
                      value={editingDraft.tempatRapat}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          tempatRapat: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Pukul / Waktu Rapat
                    </label>
                    <input
                      type="text"
                      value={editingDraft.waktuRapat}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, waktuRapat: e.target.value })
                      }
                      placeholder="09:00 WIB s/d selesai"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Paragraf Pembuka Surat Undangan
                    </label>
                    <textarea
                      rows={2}
                      value={editingDraft.narasiUndangan}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          narasiUndangan: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Jabatan Penandatangan Undangan
                    </label>
                    <input
                      type="text"
                      value={editingDraft.pengundangJabatan}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          pengundangJabatan: e.target.value,
                        })
                      }
                      placeholder="Ketua Tim Mutu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Penandatangan Undangan
                    </label>
                    <input
                      type="text"
                      value={editingDraft.pengundangNama}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          pengundangNama: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      NIP Penandatangan Undangan
                    </label>
                    <input
                      type="text"
                      value={editingDraft.pengundangNip || ""}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          pengundangNip: e.target.value,
                        })
                      }
                      placeholder="1993100820201211007"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>

                {/* Lampiran Daftar Peserta Undangan (Halaman 2-3 PDF) */}
                <div className="pt-3 border-t border-slate-200/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold text-slate-800">
                        Lampiran Daftar Peserta Undangan ({(editingDraft.daftarUndangan || []).length} Unit/Nama)
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Menampilkan tabel NO | UNIT/BIDANG/PROFESI | NAMA setelah Surat Undangan. Kosongkan jika undangan tanpa lampiran.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingDraft({
                            ...editingDraft,
                            daftarUndangan: DEFAULT_PESERTA_UNDANGAN_RSUD.map((u) => ({ ...u })),
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[11px] font-extrabold cursor-pointer"
                      >
                        Muat 38 Unit Resmi RSUD
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingDraft({
                            ...editingDraft,
                            daftarUndangan: [
                              ...(editingDraft.daftarUndangan || []),
                              { id: `und-${Date.now()}`, unit: "", nama: "" },
                            ],
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#10a37f] text-white text-[11px] font-extrabold cursor-pointer"
                      >
                        + Tambah Baris Undangan
                      </button>
                      {(editingDraft.daftarUndangan || []).length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingDraft({ ...editingDraft, daftarUndangan: [] })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-bold cursor-pointer"
                        >
                          Kosongkan
                        </button>
                      )}
                    </div>
                  </div>

                  {(editingDraft.daftarUndangan || []).length > 0 && (
                    <div className="max-h-52 overflow-y-auto border border-slate-300 rounded-xl bg-white">
                      <table className="w-full border-collapse text-xs">
                        <thead className="sticky top-0 bg-slate-100 text-slate-800 font-extrabold">
                          <tr>
                            <th className="border-b border-r border-slate-300 py-1.5 px-2 w-10 text-center">No</th>
                            <th className="border-b border-r border-slate-300 py-1.5 px-2.5 text-left">Unit / Bidang / Profesi</th>
                            <th className="border-b border-r border-slate-300 py-1.5 px-2.5 text-left">Nama</th>
                            <th className="border-b border-slate-300 py-1.5 px-2 w-12 text-center">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(editingDraft.daftarUndangan || []).map((row, idx) => (
                            <tr key={row.id || idx} className="border-b border-slate-200 last:border-b-0">
                              <td className="border-r border-slate-200 px-2 py-1 text-center font-bold text-slate-500">
                                {idx + 1}
                              </td>
                              <td className="border-r border-slate-200 p-1">
                                <input
                                  type="text"
                                  value={row.unit}
                                  placeholder="Unit/Bidang/Profesi..."
                                  onChange={(e) => {
                                    const nextList = (editingDraft.daftarUndangan || []).map((item, i) =>
                                      i === idx ? { ...item, unit: e.target.value } : item,
                                    );
                                    setEditingDraft({ ...editingDraft, daftarUndangan: nextList });
                                  }}
                                  className="w-full px-2 py-1 text-xs font-medium text-slate-800 outline-none focus:bg-emerald-50/40 rounded"
                                />
                              </td>
                              <td className="border-r border-slate-200 p-1">
                                <input
                                  type="text"
                                  value={row.nama}
                                  placeholder="Nama lengkap & gelar..."
                                  onChange={(e) => {
                                    const nextList = (editingDraft.daftarUndangan || []).map((item, i) =>
                                      i === idx ? { ...item, nama: e.target.value } : item,
                                    );
                                    setEditingDraft({ ...editingDraft, daftarUndangan: nextList });
                                  }}
                                  className="w-full px-2 py-1 text-xs font-medium text-slate-800 outline-none focus:bg-emerald-50/40 rounded"
                                />
                              </td>
                              <td className="p-1 text-center">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingDraft({
                                      ...editingDraft,
                                      daftarUndangan: (editingDraft.daftarUndangan || []).filter(
                                        (_, i) => i !== idx,
                                      ),
                                    })
                                  }
                                  className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                                  title="Hapus baris undangan"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 2: DAFTAR HADIR 14 BARIS & PENGESAHAN DIREKTUR (HALAMAN 2) */}
              <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 flex items-center gap-2">
                    <Users size={15} className="text-emerald-600" />
                    2. Daftar Hadir Pertemuan &amp; Pengesahan Direktur (Min. 25 Baris)
                  </h4>

                  <button
                    type="button"
                    onClick={() =>
                      setEditingDraft({
                        ...editingDraft,
                        pesertaHadir: [
                          ...editingDraft.pesertaHadir,
                          {
                            id: `att-${Date.now()}`,
                            nama: "",
                            unit: "",
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#10a37f] text-white text-xs font-extrabold cursor-pointer"
                  >
                    <Plus size={13} /> Tambah Peserta
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Direktur (Pengesahan Daftar Hadir)
                    </label>
                    <input
                      type="text"
                      value={editingDraft.direkturNama}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          direkturNama: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      NIP Direktur
                    </label>
                    <input
                      type="text"
                      value={editingDraft.direkturNip}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          direkturNip: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-slate-300 bg-white text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-800 font-extrabold">
                        <th className="border border-slate-300 py-2 px-3 w-12 text-center">
                          No
                        </th>
                        <th className="border border-slate-300 py-2 px-3 text-left">
                          Nama Peserta Hadir
                        </th>
                        <th className="border border-slate-300 py-2 px-3 text-left">
                          Unit / Jabatan (Direktur, Kasie, Komite Mutu, PIC Data, dll)
                        </th>
                        <th className="border border-slate-300 py-2 px-3 w-16 text-center">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {editingDraft.pesertaHadir.map((p, idx) => (
                        <tr key={p.id}>
                          <td className="border border-slate-300 py-2 px-3 text-center font-bold text-slate-600">
                            {idx + 1}
                          </td>
                          <td className="border border-slate-300 p-1.5">
                            <input
                              type="text"
                              value={p.nama}
                              placeholder="Nama lengkap peserta..."
                              onChange={(e) => {
                                const nextList = editingDraft.pesertaHadir.map(
                                  (item, i) =>
                                    i === idx ? { ...item, nama: e.target.value } : item,
                                );
                                setEditingDraft({
                                  ...editingDraft,
                                  pesertaHadir: nextList,
                                });
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-transparent focus:border-emerald-400 outline-none text-xs font-semibold text-slate-800"
                            />
                          </td>
                          <td className="border border-slate-300 p-1.5">
                            <input
                              type="text"
                              value={p.unit}
                              placeholder="Contoh: Ketua Komite Mutu / Kasie / PIC Data"
                              onChange={(e) => {
                                const nextList = editingDraft.pesertaHadir.map(
                                  (item, i) =>
                                    i === idx ? { ...item, unit: e.target.value } : item,
                                );
                                setEditingDraft({
                                  ...editingDraft,
                                  pesertaHadir: nextList,
                                });
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-transparent focus:border-emerald-400 outline-none text-xs font-semibold text-slate-800"
                            />
                          </td>
                          <td className="border border-slate-300 py-1.5 px-2 text-center">
                            <button
                              type="button"
                              data-confirm-delete="true"
                              data-confirm-label={p.nama || `Peserta #${idx + 1}`}
                              onClick={() => {
                                setEditingDraft({
                                  ...editingDraft,
                                  pesertaHadir: editingDraft.pesertaHadir.filter(
                                    (_, i) => i !== idx,
                                  ),
                                });
                              }}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                              title="Hapus baris peserta"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SECTION 3: NOTULEN PERTEMUAN, PEMBAHASAN & REKOMENDASI (HALAMAN 4 & 5) */}
              <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 flex items-center gap-2">
                    <FileText size={15} className="text-emerald-600" />
                    3. Tabel Notulen Rapat, Pembahasan &amp; Rekomendasi (Halaman 4 &amp; 5)
                  </h4>

                  <button
                    type="button"
                    onClick={handleAutoPullMutuSummary}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <Sparkles size={13} />
                    Tarik Ringkasan Capaian Mutu Otomatis
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Susunan Acara
                    </label>
                    <textarea
                      rows={4}
                      value={editingDraft.susunanAcara}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          susunanAcara: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Notulen Sebelumnya
                    </label>
                    <textarea
                      rows={4}
                      value={editingDraft.notulenSebelumnya}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          notulenSebelumnya: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-800"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Pembahasan Utama (Tampil pada Tabel Notulen Halaman 4)
                    </label>
                    <textarea
                      rows={7}
                      value={editingDraft.pembahasanHalaman1}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          pembahasanHalaman1: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-800"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Pembahasan Lanjutan (Tampil pada Bagian Atas Tabel Halaman 5)
                    </label>
                    <textarea
                      rows={4}
                      value={editingDraft.pembahasanHalaman2}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          pembahasanHalaman2: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-800"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Rekomendasi &amp; Rencana Tindak Lanjut (Tampil pada Tabel Halaman 5)
                    </label>
                    <textarea
                      rows={6}
                      value={editingDraft.rekomendasi}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          rekomendasi: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Pimpinan Pertemuan (Tanda Tangan Kiri Notulen)
                    </label>
                    <input
                      type="text"
                      value={editingDraft.pimpinanPertemuanNama}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          pimpinanPertemuanNama: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      NIP Pimpinan Pertemuan
                    </label>
                    <input
                      type="text"
                      value={editingDraft.pimpinanPertemuanNip || ""}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          pimpinanPertemuanNip: e.target.value,
                        })
                      }
                      placeholder="Opsional, contoh: 198011092003121002"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Notulen / Notulis (Tanda Tangan Kanan Notulen)
                    </label>
                    <input
                      type="text"
                      value={editingDraft.notulisNama}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          notulisNama: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      NIP Notulen / Notulis
                    </label>
                    <input
                      type="text"
                      value={editingDraft.notulisNip || ""}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          notulisNip: e.target.value,
                        })
                      }
                      placeholder="Contoh: 198807052024212005"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 4: DOKUMENTASI FOTO PERTEMUAN */}
              <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-5 space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 flex items-center gap-2">
                  <Upload size={15} className="text-emerald-600" />
                  4. Foto Dokumentasi Kegiatan (Tampil di Halaman DOKUMENTASI)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[0, 1].map((slotIdx) => {
                    const src =
                      editingDraft.dokumentasiFotos?.[slotIdx] ||
                      (slotIdx === 0
                        ? "/uploads/1787696191215_s6unn.jpg"
                        : "/uploads/1787696199997_8dhfeg.jpg");
                    return (
                      <div
                        key={slotIdx}
                        className="bg-white border border-slate-200 rounded-xl p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700">
                            Foto Dokumentasi {slotIdx + 1}
                          </span>
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-extrabold cursor-pointer">
                            <Upload size={12} />
                            Pilih Foto
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  if (typeof reader.result === "string") {
                                    const nextFotos = [
                                      editingDraft.dokumentasiFotos?.[0] || "/uploads/1787696191215_s6unn.jpg",
                                      editingDraft.dokumentasiFotos?.[1] || "/uploads/1787696199997_8dhfeg.jpg",
                                    ];
                                    nextFotos[slotIdx] = reader.result;
                                    setEditingDraft({
                                      ...editingDraft,
                                      dokumentasiFotos: nextFotos,
                                    });
                                  }
                                };
                                reader.readAsDataURL(file);
                              }}
                            />
                          </label>
                        </div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`Preview Dokumentasi ${slotIdx + 1}`}
                          className="w-full h-36 object-cover rounded-lg border border-slate-200 bg-slate-100"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-extrabold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  data-testid="save-rapat-modal-btn"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#10a37f] hover:bg-[#0e8f6e] text-white text-xs font-extrabold shadow-md cursor-pointer"
                >
                  <Save size={15} />
                  Simpan &amp; Terapkan ke Berkas F4
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
