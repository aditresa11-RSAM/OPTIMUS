import PptxGenJS from "pptxgenjs";
import {
  PresentationDeckPayload,
  PresentationIndicatorRow,
} from "@/components/rapat/rapatPresentationBuilder";

const COLORS = {
  forest: "064E3B",
  emerald: "0F8A6B",
  mint: "ECFDF5",
  mintBorder: "A7F3D0",
  ink: "0F172A",
  slate: "475569",
  muted: "64748B",
  surface: "F8FAFC",
  white: "FFFFFF",
  border: "CBD5E1",
  blue: "1D4ED8",
  amber: "B45309",
  amberBg: "FEF3C7",
  rose: "BE123C",
  roseBg: "FFE4E6",
};

function addSlideHeader(
  slide: PptxGenJS.Slide,
  deck: PresentationDeckPayload,
  slideNumber: number,
  title: string,
  subtitle: string,
) {
  // Subtle top accent strip
  slide.addShape("rect", {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.1,
    fill: { color: COLORS.emerald },
    line: { color: COLORS.emerald, width: 0 },
  });

  // Title & subtitle
  slide.addText(title, {
    x: 0.55,
    y: 0.28,
    w: 10.6,
    h: 0.45,
    fontFace: "Arial",
    fontSize: 20,
    bold: true,
    color: COLORS.forest,
  });

  slide.addText(subtitle, {
    x: 0.55,
    y: 0.72,
    w: 10.8,
    h: 0.3,
    fontFace: "Arial",
    fontSize: 11,
    color: COLORS.slate,
  });

  // Right-aligned hospital label
  slide.addText(deck.meta.hospitalName, {
    x: 10.7,
    y: 0.32,
    w: 2.1,
    h: 0.3,
    fontFace: "Arial",
    fontSize: 10,
    bold: true,
    color: COLORS.emerald,
    align: "right",
  });

  // Hairline divider
  slide.addShape("line", {
    x: 0.55,
    y: 1.08,
    w: 12.23,
    h: 0,
    line: { color: COLORS.border, width: 0.75 },
  });

  // Footer
  slide.addShape("line", {
    x: 0.55,
    y: 7.05,
    w: 12.23,
    h: 0,
    line: { color: COLORS.border, width: 0.5 },
  });

  slide.addText(
    `Komite Mutu ${deck.meta.hospitalName} · ${deck.meta.periodTitle} (${deck.meta.periodRange})`,
    {
      x: 0.55,
      y: 7.12,
      w: 9.8,
      h: 0.28,
      fontFace: "Arial",
      fontSize: 9,
      color: COLORS.muted,
    },
  );

  slide.addText(`Slide ${slideNumber} / ${deck.slides.length}`, {
    x: 11.1,
    y: 7.12,
    w: 1.68,
    h: 0.28,
    fontFace: "Arial",
    fontSize: 9,
    bold: true,
    color: COLORS.emerald,
    align: "right",
  });
}

function formatIndicatorTableRows(rows: PresentationIndicatorRow[]): PptxGenJS.TableRow[] {
  const header: PptxGenJS.TableRow = [
    {
      text: "Kode",
      options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 },
    },
    {
      text: "Indikator Mutu",
      options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "left", fontSize: 10 },
    },
    {
      text: "Target",
      options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 },
    },
    {
      text: "Capaian",
      options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 },
    },
    {
      text: "Status",
      options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 },
    },
  ];

  const body: PptxGenJS.TableRow[] = rows.map((row, idx) => {
    const rowFill = idx % 2 === 0 ? COLORS.white : COLORS.surface;
    const statusColor =
      row.status === "Tercapai"
        ? COLORS.emerald
        : row.status === "Belum Tercapai"
          ? COLORS.rose
          : COLORS.muted;
    const statusBg =
      row.status === "Tercapai"
        ? COLORS.mint
        : row.status === "Belum Tercapai"
          ? COLORS.roseBg
          : rowFill;

    return [
      { text: row.code, options: { bold: true, fill: { color: rowFill }, color: COLORS.ink, align: "center", fontSize: 9.5 } },
      { text: row.title, options: { fill: { color: rowFill }, color: COLORS.ink, align: "left", fontSize: 9.5 } },
      { text: row.target, options: { fill: { color: rowFill }, color: COLORS.slate, align: "center", fontSize: 9.5 } },
      { text: row.capaianText, options: { bold: true, fill: { color: rowFill }, color: COLORS.ink, align: "center", fontSize: 9.5 } },
      { text: row.status, options: { bold: true, fill: { color: statusBg }, color: statusColor, align: "center", fontSize: 9 } },
    ];
  });

  return [header, ...body];
}

export async function generateRapatPptxBuffer(
  deck: PresentationDeckPayload,
): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = `Komite Mutu ${deck.meta.hospitalName}`;
  pptx.company = deck.meta.hospitalName;
  pptx.subject = `Presentasi Capaian Mutu ${deck.meta.periodTitle}`;
  pptx.title = deck.meta.meetingTitle;

  // =========================================================================
  // SLIDE 1: COVER SLIDE (Executive Dark Emerald + White Accent Panel)
  // =========================================================================
  const s1 = pptx.addSlide();
  s1.background = { color: COLORS.forest };
  s1.addShape("rect", {
    x: 9.3,
    y: 0,
    w: 4.033,
    h: 7.5,
    fill: { color: COLORS.emerald },
    line: { color: COLORS.emerald, width: 0 },
  });
  s1.addShape("rect", {
    x: 0.65,
    y: 0.65,
    w: 0.14,
    h: 1.05,
    fill: { color: "34D399" },
    line: { color: "34D399", width: 0 },
  });
  s1.addText(deck.meta.hospitalSubtitle, {
    x: 0.95,
    y: 0.68,
    w: 7.8,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 12,
    bold: true,
    color: "A7F3D0",
  });
  s1.addText(deck.meta.hospitalName, {
    x: 0.95,
    y: 1.02,
    w: 7.8,
    h: 0.55,
    fontFace: "Arial",
    fontSize: 26,
    bold: true,
    color: COLORS.white,
  });

  s1.addText(deck.meta.meetingTitle, {
    x: 0.65,
    y: 2.15,
    w: 8.2,
    h: 1.85,
    fontFace: "Arial",
    fontSize: 30,
    bold: true,
    color: COLORS.white,
    valign: "top",
  });

  s1.addText(`PERIODE EVALUASI: ${deck.meta.periodBanner}`, {
    x: 0.65,
    y: 4.2,
    w: 8.2,
    h: 0.45,
    fontFace: "Arial",
    fontSize: 13,
    bold: true,
    color: "6EE7B7",
  });

  s1.addText(
    `${deck.meta.meetingDateFormatted}  |  ${deck.meta.meetingTime}\n${deck.meta.meetingLocation}`,
    {
      x: 0.65,
      y: 4.8,
      w: 8.1,
      h: 0.85,
      fontFace: "Arial",
      fontSize: 12,
      color: "E2E8F0",
      lineSpacingMultiple: 1.3,
    },
  );

  // Right executive card on cover
  s1.addShape("roundRect", {
    x: 9.7,
    y: 1.55,
    w: 3.2,
    h: 4.4,
    fill: { color: COLORS.white },
    line: { color: COLORS.white, width: 0 },
    rectRadius: 0.12,
  });
  s1.addText("RINGKASAN PAPARAN", {
    x: 9.95,
    y: 1.85,
    w: 2.7,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 11,
    bold: true,
    color: COLORS.emerald,
  });
  s1.addText(
    [
      { text: "Kategori Rapat\n", options: { bold: true, fontSize: 9.5, color: COLORS.muted } },
      { text: `${deck.meta.meetingCategory}\n\n`, options: { bold: true, fontSize: 12, color: COLORS.ink } },
      { text: "Direktur Rumah Sakit\n", options: { bold: true, fontSize: 9.5, color: COLORS.muted } },
      { text: `${deck.meta.direkturNama}\n`, options: { bold: true, fontSize: 10.5, color: COLORS.ink } },
      { text: `NIP. ${deck.meta.direkturNip}\n\n`, options: { fontSize: 9, color: COLORS.slate } },
      { text: "Pimpinan Pertemuan\n", options: { bold: true, fontSize: 9.5, color: COLORS.muted } },
      { text: `${deck.meta.pimpinanNama}\n\n`, options: { bold: true, fontSize: 10.5, color: COLORS.ink } },
      { text: "Notulis\n", options: { bold: true, fontSize: 9.5, color: COLORS.muted } },
      { text: deck.meta.notulisNama, options: { bold: true, fontSize: 10.5, color: COLORS.ink } },
    ],
    {
      x: 9.95,
      y: 2.3,
      w: 2.75,
      h: 3.4,
      fontFace: "Arial",
      valign: "top",
    },
  );
  s1.addNotes(deck.slides[0].speakerNotes);

  // =========================================================================
  // SLIDE 2: EXECUTIVE SUMMARY & AGENDA
  // =========================================================================
  const s2 = pptx.addSlide();
  s2.background = { color: COLORS.white };
  addSlideHeader(s2, deck, 2, deck.slides[1].title, deck.slides[1].subtitle);

  deck.executiveKpis.forEach((kpi, idx) => {
    const x = 0.55 + idx * 3.12;
    const accent =
      kpi.tone === "emerald"
        ? COLORS.emerald
        : kpi.tone === "blue"
          ? COLORS.blue
          : kpi.tone === "rose"
            ? COLORS.rose
            : COLORS.amber;

    s2.addShape("roundRect", {
      x,
      y: 1.32,
      w: 2.9,
      h: 1.75,
      fill: { color: COLORS.surface },
      line: { color: COLORS.border, width: 0.75 },
      rectRadius: 0.1,
    });
    s2.addShape("rect", {
      x,
      y: 1.32,
      w: 2.9,
      h: 0.08,
      fill: { color: accent },
      line: { color: accent, width: 0 },
    });
    s2.addText(kpi.label, {
      x: x + 0.18,
      y: 1.5,
      w: 2.54,
      h: 0.42,
      fontFace: "Arial",
      fontSize: 10,
      bold: true,
      color: COLORS.slate,
    });
    s2.addText(kpi.valueText, {
      x: x + 0.18,
      y: 1.95,
      w: 2.54,
      h: 0.55,
      fontFace: "Arial",
      fontSize: 28,
      bold: true,
      color: accent,
    });
    s2.addText(kpi.sublabel, {
      x: x + 0.18,
      y: 2.55,
      w: 2.54,
      h: 0.42,
      fontFace: "Arial",
      fontSize: 9,
      color: COLORS.muted,
    });
  });

  // Left box: Agenda Rapat
  s2.addShape("roundRect", {
    x: 0.55,
    y: 3.35,
    w: 5.5,
    h: 3.45,
    fill: { color: COLORS.mint },
    line: { color: COLORS.mintBorder, width: 0.75 },
    rectRadius: 0.1,
  });
  s2.addText("Susunan Acara Rapat", {
    x: 0.8,
    y: 3.55,
    w: 5.0,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 13,
    bold: true,
    color: COLORS.forest,
  });
  s2.addText(
    deck.agendaItems.map((item, i) => ({
      text: `${i + 1}. ${item}`,
      options: { breakLine: true, fontSize: 11, color: COLORS.ink, paraSpaceAfter: 6 },
    })),
    {
      x: 0.8,
      y: 4.0,
      w: 5.0,
      h: 2.6,
      fontFace: "Arial",
      valign: "top",
    },
  );

  // Right box: Sorotan Utama
  s2.addShape("roundRect", {
    x: 6.3,
    y: 3.35,
    w: 6.48,
    h: 3.45,
    fill: { color: COLORS.white },
    line: { color: COLORS.border, width: 0.75 },
    rectRadius: 0.1,
  });
  s2.addText("Sorotan Capaian Periode Ini", {
    x: 6.55,
    y: 3.55,
    w: 6.0,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 13,
    bold: true,
    color: COLORS.forest,
  });
  s2.addText(
    deck.executiveHighlights.map((item) => ({
      text: `•  ${item}`,
      options: { breakLine: true, fontSize: 10.5, color: COLORS.ink, paraSpaceAfter: 8 },
    })),
    {
      x: 6.55,
      y: 4.0,
      w: 6.0,
      h: 2.6,
      fontFace: "Arial",
      valign: "top",
    },
  );
  s2.addNotes(deck.slides[1].speakerNotes);

  // =========================================================================
  // SLIDE 3: INM 1-7 (Table + Native Bar Chart)
  // =========================================================================
  const s3 = pptx.addSlide();
  s3.background = { color: COLORS.white };
  addSlideHeader(s3, deck, 3, deck.slides[2].title, deck.slides[2].subtitle);

  s3.addTable(formatIndicatorTableRows(deck.inmPart1), {
    x: 0.55,
    y: 1.28,
    w: 7.55,
    colW: [0.85, 3.65, 0.95, 0.95, 1.15],
    border: { type: "solid", color: COLORS.border, pt: 0.5 },
    valign: "middle",
    margin: 0.05,
  });

  const inm1Labels = deck.inmPart1.map((r) => r.code);
  const inm1Values = deck.inmPart1.map((r) => r.capaianNum ?? 0);
  const inm1Targets = deck.inmPart1.map((r) => r.targetNum);
  s3.addChart(
    pptx.ChartType.bar,
    [
      { name: "Capaian (%)", labels: inm1Labels, values: inm1Values },
      { name: "Target (%)", labels: inm1Labels, values: inm1Targets },
    ],
    {
      x: 8.3,
      y: 1.28,
      w: 4.48,
      h: 5.45,
      barDir: "bar",
      barGrouping: "clustered",
      chartColors: [COLORS.emerald, "94A3B8"],
      showLegend: true,
      legendPos: "b",
      valAxisMaxVal: 100,
      valAxisMinVal: 0,
      showTitle: true,
      title: "Grafik Capaian vs Target (INM 1–7)",
      titleFontSize: 11,
      titleColor: COLORS.forest,
      dataLabelFontSize: 8,
    },
  );
  s3.addNotes(deck.slides[2].speakerNotes);

  // =========================================================================
  // SLIDE 4: INM 8-13 + Priority Unmet Callout
  // =========================================================================
  const s4 = pptx.addSlide();
  s4.background = { color: COLORS.white };
  addSlideHeader(s4, deck, 4, deck.slides[3].title, deck.slides[3].subtitle);

  s4.addTable(formatIndicatorTableRows(deck.inmPart2), {
    x: 0.55,
    y: 1.28,
    w: 7.55,
    colW: [0.85, 3.65, 0.95, 0.95, 1.15],
    border: { type: "solid", color: COLORS.border, pt: 0.5 },
    valign: "middle",
    margin: 0.05,
  });

  const inm2Labels = deck.inmPart2.map((r) => r.code);
  const inm2Values = deck.inmPart2.map((r) => r.capaianNum ?? 0);
  const inm2Targets = deck.inmPart2.map((r) => r.targetNum);
  s4.addChart(
    pptx.ChartType.bar,
    [
      { name: "Capaian (%)", labels: inm2Labels, values: inm2Values },
      { name: "Target (%)", labels: inm2Labels, values: inm2Targets },
    ],
    {
      x: 8.3,
      y: 1.28,
      w: 4.48,
      h: 3.65,
      barDir: "bar",
      barGrouping: "clustered",
      chartColors: [COLORS.emerald, "94A3B8"],
      showLegend: true,
      legendPos: "b",
      valAxisMaxVal: 100,
      valAxisMinVal: 0,
      showTitle: true,
      title: "Grafik Capaian vs Target (INM 8–13)",
      titleFontSize: 11,
      titleColor: COLORS.forest,
    },
  );

  s4.addShape("roundRect", {
    x: 8.3,
    y: 5.1,
    w: 4.48,
    h: 1.7,
    fill: { color: deck.inmSummary.unmetTitles.length > 0 ? COLORS.amberBg : COLORS.mint },
    line: { color: COLORS.border, width: 0.5 },
    rectRadius: 0.08,
  });
  s4.addText("Fokus Evaluasi INM", {
    x: 8.48,
    y: 5.2,
    w: 4.1,
    h: 0.3,
    fontFace: "Arial",
    fontSize: 11,
    bold: true,
    color: COLORS.ink,
  });
  s4.addText(
    deck.inmSummary.unmetTitles.length > 0
      ? deck.inmSummary.unmetTitles.slice(0, 3).map((t) => `• ${t}`).join("\n")
      : `Seluruh ${deck.inmSummary.measured} INM terukur telah mencapai standar target (${deck.inmSummary.pctText}).`,
    {
      x: 8.48,
      y: 5.52,
      w: 4.1,
      h: 1.18,
      fontFace: "Arial",
      fontSize: 9,
      color: COLORS.ink,
      valign: "top",
    },
  );
  s4.addNotes(deck.slides[3].speakerNotes);

  // =========================================================================
  // SLIDE 5: IMP-RS & SKP 1-6
  // =========================================================================
  const s5 = pptx.addSlide();
  s5.background = { color: COLORS.white };
  addSlideHeader(s5, deck, 5, deck.slides[4].title, deck.slides[4].subtitle);

  s5.addTable(formatIndicatorTableRows(deck.impRsRows.slice(0, 9)), {
    x: 0.55,
    y: 1.28,
    w: 12.23,
    colW: [1.3, 7.18, 1.1, 1.2, 1.45],
    border: { type: "solid", color: COLORS.border, pt: 0.5 },
    valign: "middle",
    margin: 0.05,
  });
  s5.addNotes(deck.slides[4].speakerNotes);

  // =========================================================================
  // SLIDE 6: IMP-UNIT SUMMARY
  // =========================================================================
  const s6 = pptx.addSlide();
  s6.background = { color: COLORS.white };
  addSlideHeader(s6, deck, 6, deck.slides[5].title, deck.slides[5].subtitle);

  // Summary bar strip
  const unitCards = [
    { label: "Total IMP-Unit", val: String(deck.impUnitSummary.total), color: COLORS.forest },
    { label: "Tercapai Target", val: String(deck.impUnitSummary.met), color: COLORS.emerald },
    { label: "Perlu Pembinaan", val: String(deck.impUnitSummary.unmet), color: COLORS.rose },
    { label: "Persentase Tercapai", val: deck.impUnitSummary.pctText, color: COLORS.blue },
  ];
  unitCards.forEach((c, idx) => {
    const x = 0.55 + idx * 3.12;
    s6.addShape("roundRect", {
      x,
      y: 1.28,
      w: 2.9,
      h: 1.1,
      fill: { color: COLORS.surface },
      line: { color: COLORS.border, width: 0.6 },
      rectRadius: 0.08,
    });
    s6.addText(c.label, {
      x: x + 0.16,
      y: 1.4,
      w: 2.58,
      h: 0.28,
      fontFace: "Arial",
      fontSize: 9.5,
      bold: true,
      color: COLORS.slate,
    });
    s6.addText(c.val, {
      x: x + 0.16,
      y: 1.72,
      w: 2.58,
      h: 0.5,
      fontFace: "Arial",
      fontSize: 22,
      bold: true,
      color: c.color,
    });
  });

  // Left table: Needs Attention
  s6.addText("Indikator Unit Prioritas Perbaikan", {
    x: 0.55,
    y: 2.58,
    w: 5.9,
    h: 0.32,
    fontFace: "Arial",
    fontSize: 12,
    bold: true,
    color: COLORS.rose,
  });
  const unmetRowsToDraw =
    deck.impUnitSummary.priorityRows.length > 0
      ? deck.impUnitSummary.priorityRows
      : [
          {
            code: "-",
            title: "Tidak ada indikator IMP-Unit yang di bawah target pada periode ini",
            target: "-",
            capaianText: "-",
            capaianNum: null,
            targetNum: 100,
            status: "Tercapai" as const,
          },
        ];
  s6.addTable(formatIndicatorTableRows(unmetRowsToDraw), {
    x: 0.55,
    y: 2.95,
    w: 5.95,
    colW: [0.65, 2.75, 0.8, 0.8, 0.95],
    border: { type: "solid", color: COLORS.border, pt: 0.5 },
    valign: "middle",
    margin: 0.04,
  });

  // Right table: Top Met Units
  s6.addText("Indikator Unit Mencapai Target", {
    x: 6.8,
    y: 2.58,
    w: 5.9,
    h: 0.32,
    fontFace: "Arial",
    fontSize: 12,
    bold: true,
    color: COLORS.emerald,
  });
  const metRowsToDraw =
    deck.impUnitSummary.topMetRows.length > 0
      ? deck.impUnitSummary.topMetRows
      : [
          {
            code: "-",
            title: "Belum ada data IMP-Unit terukur pada periode terpilih",
            target: "-",
            capaianText: "-",
            capaianNum: null,
            targetNum: 100,
            status: "Belum Ada Data" as const,
          },
        ];
  s6.addTable(formatIndicatorTableRows(metRowsToDraw), {
    x: 6.8,
    y: 2.95,
    w: 5.98,
    colW: [0.65, 2.78, 0.8, 0.8, 0.95],
    border: { type: "solid", color: COLORS.border, pt: 0.5 },
    valign: "middle",
    margin: 0.04,
  });
  s6.addNotes(deck.slides[5].speakerNotes);

  // =========================================================================
  // SLIDE 7: PPI & HAIS
  // =========================================================================
  const s7 = pptx.addSlide();
  s7.background = { color: COLORS.white };
  addSlideHeader(s7, deck, 7, deck.slides[6].title, deck.slides[6].subtitle);

  const ppiKpis = [
    { label: "Kepatuhan Kebersihan Tangan", val: deck.ppiSummary.hhCurrText, sub: `Target ≥ 85% · Sebelumnya: ${deck.ppiSummary.hhPrevText}` },
    { label: "Kepatuhan Penggunaan APD", val: deck.ppiSummary.apdCurrText, sub: `Target 100% · Sebelumnya: ${deck.ppiSummary.apdPrevText}` },
    { label: "Hand Hygiene Dokter / DPJP", val: deck.ppiSummary.hhDokterText, sub: "SKP 5 · Pencegahan Infeksi" },
  ];
  ppiKpis.forEach((item, idx) => {
    const x = 0.55 + idx * 4.16;
    s7.addShape("roundRect", {
      x,
      y: 1.3,
      w: 3.9,
      h: 1.45,
      fill: { color: COLORS.mint },
      line: { color: COLORS.mintBorder, width: 0.75 },
      rectRadius: 0.1,
    });
    s7.addText(item.label, {
      x: x + 0.18,
      y: 1.45,
      w: 3.54,
      h: 0.3,
      fontFace: "Arial",
      fontSize: 10.5,
      bold: true,
      color: COLORS.forest,
    });
    s7.addText(item.val, {
      x: x + 0.18,
      y: 1.78,
      w: 3.54,
      h: 0.52,
      fontFace: "Arial",
      fontSize: 26,
      bold: true,
      color: COLORS.emerald,
    });
    s7.addText(item.sub, {
      x: x + 0.18,
      y: 2.35,
      w: 3.54,
      h: 0.28,
      fontFace: "Arial",
      fontSize: 9,
      color: COLORS.slate,
    });
  });

  // HAIs Table
  const haisTable: PptxGenJS.TableRow[] = [
    [
      { text: "Jenis Infeksi HAIs", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, fontSize: 10 } },
      { text: "Standar", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 } },
      { text: "Periode Lalu", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 } },
      { text: "Rata-rata Periode Ini", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 } },
    ],
    ...deck.ppiSummary.haisRows.map((h, i): PptxGenJS.TableRow => {
      const fill = i % 2 === 0 ? COLORS.white : COLORS.surface;
      return [
        { text: h.nama, options: { bold: true, fill: { color: fill }, color: COLORS.ink, fontSize: 10 } },
        { text: h.standar, options: { fill: { color: fill }, color: COLORS.slate, align: "center", fontSize: 10 } },
        { text: h.prevVal, options: { fill: { color: fill }, color: COLORS.slate, align: "center", fontSize: 10 } },
        { text: h.avg, options: { bold: true, fill: { color: fill }, color: COLORS.emerald, align: "center", fontSize: 10 } },
      ];
    }),
  ];

  s7.addTable(haisTable, {
    x: 0.55,
    y: 3.05,
    w: 7.5,
    colW: [3.1, 1.4, 1.4, 1.6],
    border: { type: "solid", color: COLORS.border, pt: 0.5 },
    valign: "middle",
    margin: 0.06,
  });

  s7.addShape("roundRect", {
    x: 8.3,
    y: 3.05,
    w: 4.48,
    h: 3.65,
    fill: { color: COLORS.surface },
    line: { color: COLORS.border, width: 0.75 },
    rectRadius: 0.1,
  });
  s7.addText("Catatan Analisis PPI", {
    x: 8.5,
    y: 3.25,
    w: 4.1,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 12,
    bold: true,
    color: COLORS.forest,
  });
  s7.addText(deck.ppiSummary.analisaSingkat || "Surveilans HAIs terus dimonitor secara rutin oleh IPCN dan Tim PPI.", {
    x: 8.5,
    y: 3.68,
    w: 4.1,
    h: 2.8,
    fontFace: "Arial",
    fontSize: 10,
    color: COLORS.ink,
    valign: "top",
    lineSpacingMultiple: 1.25,
  });
  s7.addNotes(deck.slides[6].speakerNotes);

  // =========================================================================
  // SLIDE 8: SPM, CLINICAL PATHWAY & RAWAT INAP
  // =========================================================================
  const s8 = pptx.addSlide();
  s8.background = { color: COLORS.white };
  addSlideHeader(s8, deck, 8, deck.slides[7].title, deck.slides[7].subtitle);

  const spmTableRows: PptxGenJS.TableRow[] = [
    [
      { text: "Kelompok Bidang SPM", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, fontSize: 10 } },
      { text: "Total", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 } },
      { text: "Terukur", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 } },
      { text: "Tercapai", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 } },
      { text: "Capaian", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 10 } },
    ],
    ...deck.spmClusters.map((c, i): PptxGenJS.TableRow => {
      const fill = i % 2 === 0 ? COLORS.white : COLORS.surface;
      return [
        { text: c.domainTitle, options: { bold: true, fill: { color: fill }, color: COLORS.ink, fontSize: 10 } },
        { text: String(c.total), options: { fill: { color: fill }, color: COLORS.slate, align: "center", fontSize: 10 } },
        { text: String(c.measured), options: { fill: { color: fill }, color: COLORS.slate, align: "center", fontSize: 10 } },
        { text: String(c.met), options: { bold: true, fill: { color: fill }, color: COLORS.emerald, align: "center", fontSize: 10 } },
        { text: c.pctText, options: { bold: true, fill: { color: COLORS.mint }, color: COLORS.forest, align: "center", fontSize: 10 } },
      ];
    }),
  ];

  s8.addTable(spmTableRows, {
    x: 0.55,
    y: 1.32,
    w: 7.55,
    colW: [3.45, 0.95, 1.0, 1.0, 1.15],
    border: { type: "solid", color: COLORS.border, pt: 0.5 },
    valign: "middle",
    margin: 0.06,
  });

  // PPK/CP Box
  s8.addShape("roundRect", {
    x: 0.55,
    y: 3.95,
    w: 7.55,
    h: 2.75,
    fill: { color: COLORS.mint },
    line: { color: COLORS.mintBorder, width: 0.75 },
    rectRadius: 0.1,
  });
  s8.addText("Evaluasi Panduan Praktik Klinik (PPK) / Clinical Pathway (CP)", {
    x: 0.8,
    y: 4.15,
    w: 7.0,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 12,
    bold: true,
    color: COLORS.forest,
  });
  s8.addText(
    `Capaian Periode: ${deck.cpAndRanap.cpAvgText}  (Standar: ${deck.cpAndRanap.cpTargetText})  ·  Status: ${deck.cpAndRanap.cpStatus}`,
    {
      x: 0.8,
      y: 4.6,
      w: 7.0,
      h: 0.4,
      fontFace: "Arial",
      fontSize: 13,
      bold: true,
      color: COLORS.emerald,
    },
  );
  s8.addText(
    deck.spmSummary.unmetTitles.length > 0
      ? `SPM yang perlu percepatan: ${deck.spmSummary.unmetTitles.slice(0, 3).join("; ")}.`
      : "Seluruh indikator SPM yang telah terinput pada periode ini berada dalam koridor standar.",
    {
      x: 0.8,
      y: 5.15,
      w: 7.0,
      h: 1.3,
      fontFace: "Arial",
      fontSize: 10,
      color: COLORS.ink,
      valign: "top",
    },
  );

  // Right: Rawat Inap Stats Table
  s8.addText("Indikator Efisiensi Rawat Inap", {
    x: 8.35,
    y: 1.32,
    w: 4.4,
    h: 0.32,
    fontFace: "Arial",
    fontSize: 12,
    bold: true,
    color: COLORS.forest,
  });
  const ranapTableRows: PptxGenJS.TableRow[] = [
    [
      { text: "Indikator", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, fontSize: 9.5 } },
      { text: "Standar", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 9.5 } },
      { text: "Capaian", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 9.5 } },
    ],
    ...deck.cpAndRanap.ranapHighlights.map((r, i): PptxGenJS.TableRow => {
      const fill = i % 2 === 0 ? COLORS.white : COLORS.surface;
      return [
        { text: r.label, options: { bold: true, fill: { color: fill }, color: COLORS.ink, fontSize: 9.5 } },
        { text: r.standar, options: { fill: { color: fill }, color: COLORS.slate, align: "center", fontSize: 9.5 } },
        { text: r.value, options: { bold: true, fill: { color: fill }, color: COLORS.emerald, align: "center", fontSize: 9.5 } },
      ];
    }),
  ];
  s8.addTable(ranapTableRows, {
    x: 8.35,
    y: 1.72,
    w: 4.43,
    colW: [1.83, 1.35, 1.25],
    border: { type: "solid", color: COLORS.border, pt: 0.5 },
    valign: "middle",
    margin: 0.05,
  });
  s8.addNotes(deck.slides[7].speakerNotes);

  // =========================================================================
  // SLIDE 9: IKP, BUDAYA KESELAMATAN & MANAJEMEN RISIKO
  // =========================================================================
  const s9 = pptx.addSlide();
  s9.background = { color: COLORS.white };
  addSlideHeader(s9, deck, 9, deck.slides[8].title, deck.slides[8].subtitle);

  s9.addChart(
    pptx.ChartType.bar,
    [
      {
        name: "Jumlah Laporan IKP",
        labels: deck.safetyAndRisk.ikpCounts.map((c) => c.jenis),
        values: deck.safetyAndRisk.ikpCounts.map((c) => c.jumlah),
      },
    ],
    {
      x: 0.55,
      y: 1.3,
      w: 5.5,
      h: 3.4,
      barDir: "col",
      chartColors: [COLORS.emerald],
      showLegend: false,
      showTitle: true,
      title: `Distribusi Laporan IKP (Total: ${deck.safetyAndRisk.ikpTotal})`,
      titleFontSize: 11,
      titleColor: COLORS.forest,
      showValue: true,
    },
  );

  s9.addShape("roundRect", {
    x: 0.55,
    y: 4.9,
    w: 5.5,
    h: 1.85,
    fill: { color: COLORS.mint },
    line: { color: COLORS.mintBorder, width: 0.75 },
    rectRadius: 0.08,
  });
  s9.addText("Survei Budaya Keselamatan Pasien", {
    x: 0.75,
    y: 5.05,
    w: 5.1,
    h: 0.3,
    fontFace: "Arial",
    fontSize: 11,
    bold: true,
    color: COLORS.forest,
  });
  s9.addText(`Skor Budaya Keselamatan: ${deck.safetyAndRisk.budayaScoreText}`, {
    x: 0.75,
    y: 5.4,
    w: 5.1,
    h: 0.4,
    fontFace: "Arial",
    fontSize: 16,
    bold: true,
    color: COLORS.emerald,
  });
  s9.addText(deck.safetyAndRisk.ikpAnalisa.slice(0, 200), {
    x: 0.75,
    y: 5.85,
    w: 5.1,
    h: 0.8,
    fontFace: "Arial",
    fontSize: 9,
    color: COLORS.ink,
    valign: "top",
  });

  // Right: Top Priority Risks Table
  s9.addText("Profil Risiko Prioritas Rumah Sakit", {
    x: 6.3,
    y: 1.3,
    w: 6.45,
    h: 0.32,
    fontFace: "Arial",
    fontSize: 12,
    bold: true,
    color: COLORS.forest,
  });

  const riskRows: PptxGenJS.TableRow[] = [
    [
      { text: "No", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 9.5 } },
      { text: "Pernyataan Risiko & Unit", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, fontSize: 9.5 } },
      { text: "Status", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, align: "center", fontSize: 9.5 } },
      { text: "Rencana Pengendalian", options: { bold: true, fill: { color: COLORS.forest }, color: COLORS.white, fontSize: 9.5 } },
    ],
    ...deck.safetyAndRisk.priorityRisks.map((r, i): PptxGenJS.TableRow => {
      const fill = i % 2 === 0 ? COLORS.white : COLORS.surface;
      return [
        { text: String(r.no), options: { bold: true, fill: { color: fill }, color: COLORS.ink, align: "center", fontSize: 9 } },
        { text: `${r.pernyataan}\n(${r.unit})`, options: { fill: { color: fill }, color: COLORS.ink, fontSize: 8.8 } },
        { text: r.skor, options: { bold: true, fill: { color: COLORS.amberBg }, color: COLORS.amber, align: "center", fontSize: 8.5 } },
        { text: r.kontrol, options: { fill: { color: fill }, color: COLORS.slate, fontSize: 8.8 } },
      ];
    }),
  ];
  s9.addTable(riskRows, {
    x: 6.3,
    y: 1.68,
    w: 6.48,
    colW: [0.45, 2.35, 1.38, 2.3],
    border: { type: "solid", color: COLORS.border, pt: 0.5 },
    valign: "middle",
    margin: 0.05,
  });
  s9.addNotes(deck.slides[8].speakerNotes);

  // =========================================================================
  // SLIDE 10: REKOMENDASI, RTL & PENUTUP
  // =========================================================================
  const s10 = pptx.addSlide();
  s10.background = { color: COLORS.white };
  addSlideHeader(s10, deck, 10, deck.slides[9].title, deck.slides[9].subtitle);

  // Left: System-Derived Priority Actions
  s10.addShape("roundRect", {
    x: 0.55,
    y: 1.32,
    w: 5.95,
    h: 4.35,
    fill: { color: COLORS.surface },
    line: { color: COLORS.border, width: 0.75 },
    rectRadius: 0.1,
  });
  s10.addText("Fokus Perbaikan Berdasarkan Capaian Periode", {
    x: 0.8,
    y: 1.52,
    w: 5.45,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 12.5,
    bold: true,
    color: COLORS.forest,
  });
  s10.addText(
    deck.recommendations.autoSystemActions.map((act, i) => ({
      text: `${i + 1}. ${act}`,
      options: { breakLine: true, fontSize: 10.5, color: COLORS.ink, paraSpaceAfter: 9 },
    })),
    {
      x: 0.8,
      y: 2.0,
      w: 5.45,
      h: 3.45,
      fontFace: "Arial",
      valign: "top",
    },
  );

  // Right: Committee Meeting Recommendations
  s10.addShape("roundRect", {
    x: 6.8,
    y: 1.32,
    w: 5.98,
    h: 4.35,
    fill: { color: COLORS.mint },
    line: { color: COLORS.mintBorder, width: 0.75 },
    rectRadius: 0.1,
  });
  s10.addText("Rekomendasi & Tindak Lanjut Rapat Komite Mutu", {
    x: 7.05,
    y: 1.52,
    w: 5.48,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 12.5,
    bold: true,
    color: COLORS.forest,
  });
  s10.addText(
    deck.recommendations.meetingRecommendations.map((rec, i) => ({
      text: `${i + 1}. ${rec}`,
      options: { breakLine: true, fontSize: 10.5, color: COLORS.ink, paraSpaceAfter: 8 },
    })),
    {
      x: 7.05,
      y: 2.0,
      w: 5.48,
      h: 3.45,
      fontFace: "Arial",
      valign: "top",
    },
  );

  // Closing Banner
  s10.addShape("roundRect", {
    x: 0.55,
    y: 5.9,
    w: 12.23,
    h: 0.95,
    fill: { color: COLORS.forest },
    line: { color: COLORS.forest, width: 0 },
    rectRadius: 0.1,
  });
  s10.addText("TERIMA KASIH — KOMITE MUTU UOBK RSUD AL-MULK KOTA SUKABUMI", {
    x: 0.8,
    y: 6.02,
    w: 11.7,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 13,
    bold: true,
    color: COLORS.white,
    align: "center",
  });
  s10.addText(
    `Mengetahui: Direktur UOBK RSUD Al-Mulk — ${deck.meta.direkturNama} (NIP. ${deck.meta.direkturNip})`,
    {
      x: 0.8,
      y: 6.4,
      w: 11.7,
      h: 0.3,
      fontFace: "Arial",
      fontSize: 10,
      color: "A7F3D0",
      align: "center",
    },
  );
  s10.addNotes(deck.slides[9].speakerNotes);

  const rawOutput = await pptx.write({ outputType: "nodebuffer" });
  return Buffer.isBuffer(rawOutput) ? rawOutput : Buffer.from(rawOutput as ArrayBuffer);
}
