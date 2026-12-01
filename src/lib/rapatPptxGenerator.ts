import fs from "fs";
import path from "path";
import PptxGenJS from "pptxgenjs";
import {
  PresentationDeckPayload,
  PresentationIndicatorRow,
  PresentationImpUnitRow,
} from "@/components/rapat/rapatPresentationBuilder";

const COLORS = {
  blueHeader: "4472C4",
  blueRowA: "D9E2F3",
  blueRowB: "EDF2FA",
  blueBoxBg: "EBF2FB",
  pdsaRowA: "E9EDF4",
  pdsaRowB: "F4F6FA",
  crimsonHeader: "C00000",
  crimsonRowA: "F9E2E2",
  crimsonRowB: "FDF2F2",
  emerald: "0F8A6B",
  forest: "064E3B",
  ink: "0F172A",
  slate: "334155",
  muted: "64748B",
  white: "FFFFFF",
  red: "DC2626",
  border: "CBD5E1",
};

function readPublicImageDataUri(relPath: string): string | null {
  try {
    const abs = path.join(process.cwd(), "public", "images", "rapat", relPath);
    if (!fs.existsSync(abs)) return null;
    const ext = path.extname(abs).toLowerCase();
    const mime = ext === ".png" ? "image/png" : "image/jpeg";
    const b64 = fs.readFileSync(abs).toString("base64");
    return `data:${mime};base64,${b64}`;
  } catch {
    return null;
  }
}

function applyWaveBackground(
  slide: PptxGenJS.Slide,
  bgDataUri: string | null,
  logoRsDataUri: string | null,
  showTopRightLogo: boolean,
) {
  if (bgDataUri) {
    slide.background = { data: bgDataUri };
  } else {
    slide.background = { color: COLORS.white };
  }

  // Mask out the baked top-right corner in ppt_bg_waves.jpg so clean UOBK RSUD Al-Mulk logo shows
  slide.addShape("rect", {
    x: 10.35,
    y: 0,
    w: 2.98,
    h: 1.75,
    fill: { color: COLORS.white },
    line: { color: COLORS.white, width: 0 },
  });

  if (showTopRightLogo && logoRsDataUri) {
    slide.addImage({
      data: logoRsDataUri,
      x: 11.47,
      y: 0.16,
      w: 1.32,
      h: 1.38,
      sizing: { type: "contain", w: 1.32, h: 1.38 },
    });
  }
}

function addSummaryTableToSlide(
  slide: PptxGenJS.Slide,
  rows: PresentationIndicatorRow[],
  avgColTitle: string,
  y: number,
  fontSize = 10,
) {
  const header: PptxGenJS.TableRow = [
    {
      text: "No",
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize },
    },
    {
      text: "Indikator",
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "left", fontSize },
    },
    {
      text: "Standar",
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize },
    },
    {
      text: avgColTitle,
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize },
    },
    {
      text: "Keterangan",
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize },
    },
  ];

  const body: PptxGenJS.TableRow[] = rows.map((r, idx) => {
    const fill = idx % 2 === 0 ? COLORS.blueRowA : COLORS.blueRowB;
    const isUnmet = r.status === "Belum Tercapai";
    const ket =
      r.status === "Tercapai"
        ? "Tercapai"
        : r.status === "Belum Tercapai"
          ? "Belum tercapai"
          : "Belum Input";

    return [
      { text: String(idx + 1), options: { bold: true, fill: { color: fill }, color: COLORS.ink, align: "center", fontSize } },
      { text: r.title, options: { fill: { color: fill }, color: COLORS.ink, align: "left", fontSize } },
      { text: r.target, options: { fill: { color: fill }, color: COLORS.ink, align: "center", fontSize } },
      { text: r.capaianText, options: { bold: true, fill: { color: fill }, color: COLORS.ink, align: "center", fontSize } },
      {
        text: ket,
        options: {
          bold: true,
          fill: { color: fill },
          color: isUnmet ? COLORS.red : r.status === "Tercapai" ? COLORS.ink : COLORS.muted,
          align: "center",
          fontSize,
        },
      },
    ];
  });

  const rowHeight = rows.length <= 7 ? 0.56 : 0.39;

  slide.addTable([header, ...body], {
    x: 0.6,
    y,
    w: 12.13,
    colW: [0.65, 5.75, 1.45, 2.35, 1.93],
    rowH: [0.46, ...rows.map(() => rowHeight)],
    border: { type: "solid", color: COLORS.white, pt: 1 },
    valign: "middle",
    margin: 0.06,
  });
}

function addInmComparisonTableToSlide(
  slide: PptxGenJS.Slide,
  deck: PresentationDeckPayload,
  y: number,
  fontSize = 10.5,
) {
  const { inmComparisonTable: rows, inmComparisonSummary: summary } = deck;

  const header: PptxGenJS.TableRow = [
    {
      text: "No",
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize },
    },
    {
      text: "Indikator",
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "left", fontSize },
    },
    {
      text: "Standar",
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize },
    },
    {
      text: `Capaian ${summary.baseShortTag}`,
      options: { bold: true, fill: { color: "365DA6" }, color: COLORS.white, align: "center", fontSize },
    },
    {
      text: `Capaian ${summary.currShortTag}`,
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize },
    },
    {
      text: "GAP",
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize },
    },
    {
      text: "Keterangan",
      options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize },
    },
  ];

  const body: PptxGenJS.TableRow[] = rows.map((r, idx) => {
    const fill = idx % 2 === 0 ? COLORS.blueRowA : COLORS.blueRowB;
    const isUnmet = r.currStatus === "Belum Tercapai";
    const ket =
      r.currStatus === "Tercapai"
        ? "Tercapai"
        : r.currStatus === "Belum Tercapai"
          ? "Belum tercapai"
          : "Belum Input";
    const gapColor =
      r.trendStatus === "improved"
        ? COLORS.emerald
        : r.trendStatus === "declined"
          ? COLORS.red
          : COLORS.muted;
    const gapPrefix =
      r.trendStatus === "improved"
        ? "▲ "
        : r.trendStatus === "declined"
          ? "▼ "
          : "";

    return [
      { text: String(idx + 1), options: { bold: true, fill: { color: fill }, color: COLORS.ink, align: "center", fontSize } },
      { text: r.title, options: { fill: { color: fill }, color: COLORS.ink, align: "left", fontSize } },
      { text: r.target, options: { fill: { color: fill }, color: COLORS.ink, align: "center", fontSize } },
      {
        text: r.baseCapaianText,
        options: {
          bold: r.baseHasData,
          fill: { color: fill },
          color: !r.baseHasData ? COLORS.muted : r.baseStatus === "Belum Tercapai" ? COLORS.red : COLORS.ink,
          align: "center",
          fontSize,
        },
      },
      {
        text: r.currCapaianText,
        options: {
          bold: r.currHasData,
          fill: { color: fill },
          color: !r.currHasData ? COLORS.muted : isUnmet ? COLORS.red : COLORS.ink,
          align: "center",
          fontSize,
        },
      },
      {
        text: r.trendStatus === "no_data" ? "-" : `${gapPrefix}${r.deltaFormatted}`,
        options: { bold: r.trendStatus !== "no_data", fill: { color: fill }, color: gapColor, align: "center", fontSize },
      },
      {
        text: ket,
        options: {
          bold: true,
          fill: { color: fill },
          color: isUnmet ? COLORS.red : r.currStatus === "Tercapai" ? COLORS.forest : COLORS.muted,
          align: "center",
          fontSize,
        },
      },
    ];
  });

  slide.addTable([header, ...body], {
    x: 0.45,
    y,
    w: 12.43,
    colW: [0.55, 4.48, 1.15, 1.65, 1.65, 1.3, 1.65],
    rowH: [0.46, ...rows.map(() => 0.385)],
    border: { type: "solid", color: COLORS.white, pt: 1 },
    valign: "middle",
    margin: 0.05,
  });
}

function addImpUnitTableToSlide(
  slide: PptxGenJS.Slide,
  rows: PresentationImpUnitRow[],
) {
  const header: PptxGenJS.TableRow = [
    { text: "No", options: { bold: true, fill: { color: COLORS.crimsonHeader }, color: COLORS.white, align: "center", fontSize: 10.5 } },
    { text: "Indikator", options: { bold: true, fill: { color: COLORS.crimsonHeader }, color: COLORS.white, align: "left", fontSize: 10.5 } },
    { text: "Standar", options: { bold: true, fill: { color: COLORS.crimsonHeader }, color: COLORS.white, align: "center", fontSize: 10.5 } },
    { text: "Rata-rata Capaian", options: { bold: true, fill: { color: COLORS.crimsonHeader }, color: COLORS.white, align: "center", fontSize: 10.5 } },
    { text: "Keterangan", options: { bold: true, fill: { color: COLORS.crimsonHeader }, color: COLORS.white, align: "center", fontSize: 10.5 } },
  ];

  const body: PptxGenJS.TableRow[] = rows.map((r, idx) => {
    const fill = idx % 2 === 0 ? COLORS.crimsonRowA : COLORS.crimsonRowB;
    const isUnmet = r.isMet === false;
    return [
      { text: String(r.no), options: { bold: true, fill: { color: fill }, color: COLORS.ink, align: "center", fontSize: 10.5 } },
      { text: r.title, options: { fill: { color: fill }, color: COLORS.ink, align: "left", fontSize: 10.5 } },
      { text: r.standar, options: { fill: { color: fill }, color: COLORS.ink, align: "center", fontSize: 10.5 } },
      { text: r.capaianText, options: { bold: true, fill: { color: fill }, color: COLORS.ink, align: "center", fontSize: 10.5 } },
      {
        text: r.keterangan,
        options: {
          bold: true,
          fill: { color: fill },
          color: isUnmet ? COLORS.red : r.isMet ? COLORS.forest : COLORS.muted,
          align: "center",
          fontSize: 10.5,
        },
      },
    ];
  });

  slide.addTable([header, ...body], {
    x: 0.46,
    y: 1.55,
    w: 12.4,
    colW: [0.7, 6.2, 1.5, 2.0, 2.0],
    rowH: [0.46, ...rows.map(() => 0.46)],
    border: { type: "solid", color: COLORS.white, pt: 1 },
    valign: "middle",
    margin: 0.06,
  });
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

  const bgWaves = readPublicImageDataUri("ppt_bg_waves.jpg");
  const logoRs = readPublicImageDataUri("logo_rsud_almulk.png");
  const logoKars = readPublicImageDataUri("logo_kars_paripurna.png");
  const imgStruktur = readPublicImageDataUri("struktur_organisasi_tim_mutu.jpg");
  const imgInmKemenkes = readPublicImageDataUri("pelaporan_inm_kemenkes.png");
  const imgIkpKemenkes = readPublicImageDataUri("monitoring_ikp_kemenkes.jpg");
  const imgAlurIkp = readPublicImageDataUri("alur_pelaporan_insiden.png");

  for (const slideMeta of deck.slides) {
    const s = pptx.addSlide();

    switch (slideMeta.kind) {
      case "cover": {
        applyWaveBackground(s, bgWaves, logoRs, false);
        if (logoRs) {
          s.addImage({ data: logoRs, x: 9.86, y: 0.25, w: 1.15, h: 1.38, sizing: { type: "contain", w: 1.15, h: 1.38 } });
        }
        if (logoKars) {
          s.addImage({ data: logoKars, x: 11.2, y: 0.3, w: 1.5, h: 1.3, sizing: { type: "contain", w: 1.5, h: 1.3 } });
        }
        s.addText(
          "UPAYA PENINGKATAN MUTU DAN KESELAMATAN PASIEN\nUOBK RSUD AL-MULK KOTA SUKABUMI",
          {
            x: 1.0,
            y: 2.2,
            w: 11.33,
            h: 2.3,
            fontFace: "Arial",
            fontSize: 32,
            bold: true,
            color: COLORS.ink,
            align: "center",
            valign: "middle",
            lineSpacingMultiple: 1.2,
          },
        );
        s.addText(deck.meta.periodBanner, {
          x: 2.0,
          y: 4.55,
          w: 9.33,
          h: 0.48,
          fontFace: "Arial",
          fontSize: 15,
          bold: true,
          color: COLORS.emerald,
          align: "center",
        });
        s.addText(`${deck.meta.meetingDateFormatted} · ${deck.meta.meetingLocation}`, {
          x: 2.0,
          y: 5.08,
          w: 9.33,
          h: 0.38,
          fontFace: "Arial",
          fontSize: 11.5,
          color: COLORS.muted,
          align: "center",
        });
        break;
      }

      case "pejuang_mutu": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        if (imgStruktur) {
          s.addImage({
            data: imgStruktur,
            x: 0.64,
            y: 0.45,
            w: 5.16,
            h: 6.55,
            sizing: { type: "contain", w: 5.16, h: 6.55 },
          });
        }
        s.addText("PEJUANG MUTU UNIT\nUOBK RSUD AL MULK\nKOTA SUKABUMI", {
          x: 6.25,
          y: 1.65,
          w: 6.55,
          h: 1.6,
          fontFace: "Arial",
          fontSize: 28,
          bold: true,
          color: COLORS.ink,
          lineSpacingMultiple: 1.15,
        });
        s.addText(
          [
            { text: "Penanggung Jawab: ", options: { bold: true, color: COLORS.forest } },
            { text: "Kepala Instalasi / Kepala Unit\n", options: { color: COLORS.ink } },
            { text: "Validator: ", options: { bold: true, color: COLORS.forest } },
            { text: "Tim Mutu\n", options: { color: COLORS.ink } },
            { text: "Pengumpul Data: ", options: { bold: true, color: COLORS.forest } },
            { text: "Kepala Ruangan dan PIC Data Unit", options: { color: COLORS.ink } },
          ],
          {
            x: 6.25,
            y: 3.45,
            w: 6.55,
            h: 2.4,
            fontFace: "Arial",
            fontSize: 17,
            lineSpacingMultiple: 1.5,
          },
        );
        break;
      }

      case "inm_overview": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        s.addText("(INM) Indikator Nasional Mutu PMK. NO 30 Tahun 2022", {
          x: 0.65,
          y: 0.45,
          w: 10.6,
          h: 1.1,
          fontFace: "Arial",
          fontSize: 28,
          bold: true,
          color: COLORS.ink,
        });
        s.addText(
          deck.inmPart1.map((item, i) => ({
            text: `${i + 1}. ${item.title}`,
            options: { breakLine: true, fontSize: 15, bold: true, color: COLORS.ink, paraSpaceAfter: 10 },
          })),
          { x: 0.65, y: 1.95, w: 5.8, h: 4.8, fontFace: "Arial", valign: "top" },
        );
        s.addText(
          deck.inmPart2.map((item, i) => ({
            text: `${i + 8}. ${item.title}`,
            options: { breakLine: true, fontSize: 15, bold: true, color: COLORS.ink, paraSpaceAfter: 10 },
          })),
          { x: 6.75, y: 1.95, w: 6.0, h: 4.8, fontFace: "Arial", valign: "top" },
        );
        break;
      }

      case "inm_table_comparison": {
        applyWaveBackground(s, bgWaves, logoRs, false);
        s.addText(slideMeta.title, {
          x: 0.45,
          y: 0.14,
          w: 12.43,
          h: 0.48,
          fontFace: "Arial",
          fontSize: 19,
          bold: true,
          color: COLORS.ink,
          align: "center",
        });
        const sum = deck.inmComparisonSummary;
        s.addText(
          `Tercapai ${sum.baseShortTag}: ${sum.baseTercapai}/13   |   Tercapai ${sum.currShortTag}: ${sum.currTercapai}/13   |   Membaik: ${sum.improved}   |   Turun: ${sum.declined}   |   Stabil: ${sum.unchanged}`,
          {
            x: 0.45,
            y: 0.62,
            w: 12.43,
            h: 0.28,
            fontFace: "Arial",
            fontSize: 10,
            bold: true,
            color: COLORS.emerald,
            align: "center",
          },
        );
        addInmComparisonTableToSlide(s, deck, 0.96, 10.5);
        break;
      }

      case "inm_detail": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        const detail = deck.inmDetails[slideMeta.refIndex ?? 0] || deck.inmDetails[0];
        s.addText(`${detail.index + 1}. ${detail.title}`, {
          x: 0.45,
          y: 0.38,
          w: 10.8,
          h: 0.72,
          fontFace: "Arial",
          fontSize: 22,
          bold: true,
          color: COLORS.ink,
        });

        // Top-Left: Line Chart
        const chartLabels = detail.monthLabels.map((l) =>
          detail.monthLabels.length > 6 ? l.slice(0, 3) : l,
        );
        s.addChart(
          pptx.ChartType.line,
          [
            {
              name: "Capaian",
              labels: chartLabels,
              values: detail.monthValues.map((v) => v ?? 0),
            },
            {
              name: "Standar",
              labels: chartLabels,
              values: chartLabels.map(() => detail.targetNum),
            },
          ],
          {
            x: 0.38,
            y: 1.4,
            w: 5.55,
            h: 3.45,
            chartColors: [COLORS.blueHeader, "ED7D31"],
            lineDataSymbol: "circle",
            lineSize: 2.5,
            showLegend: true,
            legendPos: "b",
            showTitle: true,
            title: "Capaian",
            titleFontSize: 11,
            valAxisMinVal: 0,
            valAxisMaxVal: 100,
            showValue: true,
            dataLabelFontSize: 8.5,
          },
        );

        // Bottom-Left: Analisa Box
        s.addShape("roundRect", {
          x: 0.38,
          y: 4.98,
          w: 5.55,
          h: 2.1,
          fill: { color: COLORS.white },
          line: { color: COLORS.border, width: 0.75 },
          rectRadius: 0.08,
        });
        s.addText(
          [
            { text: `${detail.title}\n`, options: { bold: true, fontSize: 11, color: COLORS.ink } },
            { text: detail.analisa, options: { fontSize: 10, color: COLORS.slate } },
          ],
          {
            x: 0.52,
            y: 5.08,
            w: 5.27,
            h: 1.9,
            fontFace: "Arial",
            valign: "top",
            lineSpacingMultiple: 1.2,
          },
        );

        // Right Column: 4-row PDSA Table
        const pdsaRows: PptxGenJS.TableRow[] = (
          [
            { lbl: "PLAN", pts: detail.pdsa.plan, fill: COLORS.pdsaRowA },
            { lbl: "DO", pts: detail.pdsa.do, fill: COLORS.pdsaRowB },
            { lbl: "STUDY", pts: detail.pdsa.study, fill: COLORS.pdsaRowA },
            { lbl: "ACTION", pts: detail.pdsa.action, fill: COLORS.pdsaRowB },
          ] as const
        ).map((row) => [
          {
            text: row.lbl,
            options: {
              bold: true,
              fill: { color: COLORS.blueHeader },
              color: COLORS.white,
              align: "center",
              valign: "middle",
              fontSize: 12,
            },
          },
          {
            text: row.pts.map((p) => (row.pts.length > 1 ? `• ${p}` : p)).join("\n"),
            options: {
              fill: { color: row.fill },
              color: COLORS.ink,
              valign: "middle",
              fontSize: 10.5,
            },
          },
        ]);

        s.addTable(pdsaRows, {
          x: 6.13,
          y: 1.4,
          w: 6.82,
          colW: [1.35, 5.47],
          rowH: [1.35, 1.55, 1.3, 1.48],
          border: { type: "solid", color: COLORS.white, pt: 1.2 },
          margin: 0.08,
        });
        break;
      }

      case "kemenkes_inm": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        s.addText("Pelaporan INM Ke KEMENKES", {
          x: 0.65,
          y: 0.38,
          w: 10.6,
          h: 0.85,
          fontFace: "Arial",
          fontSize: 28,
          bold: true,
          color: COLORS.ink,
        });
        s.addText(
          `Progress Input Data OPTIMUS: ${deck.inmSummary.measured}/13 INM Terukur (${deck.meta.periodTitle})`,
          {
            x: 0.65,
            y: 1.25,
            w: 10.6,
            h: 0.35,
            fontFace: "Arial",
            fontSize: 12,
            bold: true,
            color: COLORS.emerald,
          },
        );
        if (imgInmKemenkes) {
          s.addImage({
            data: imgInmKemenkes,
            x: 0.85,
            y: 1.75,
            w: 11.6,
            h: 5.25,
            sizing: { type: "contain", w: 11.6, h: 5.25 },
          });
        }
        break;
      }

      case "imprs_cover": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        s.addText("IMP-RS\nIndikator Mutu Prioritas Rumah Sakit", {
          x: 0.9,
          y: 2.35,
          w: 11.5,
          h: 2.2,
          fontFace: "Arial",
          fontSize: 38,
          bold: true,
          color: COLORS.ink,
          align: "center",
          valign: "middle",
          lineSpacingMultiple: 1.25,
        });
        s.addText(
          `${deck.meta.periodTitle} · ${deck.impRsSummary.met}/${deck.impRsSummary.measured} Tercapai (${deck.impRsSummary.pctText})`,
          {
            x: 2.0,
            y: 4.65,
            w: 9.3,
            h: 0.45,
            fontFace: "Arial",
            fontSize: 14,
            bold: true,
            color: COLORS.emerald,
            align: "center",
          },
        );
        break;
      }

      case "imprs_table_1": {
        applyWaveBackground(s, bgWaves, logoRs, false);
        s.addText(slideMeta.title, {
          x: 0.6,
          y: 0.12,
          w: 12.13,
          h: 0.55,
          fontFace: "Arial",
          fontSize: 22,
          bold: true,
          color: COLORS.ink,
          align: "center",
        });
        s.addText("1. Indikator Sasaran Keselamatan Pasien (SKP 1 – SKP 6)", {
          x: 0.6,
          y: 0.72,
          w: 12.13,
          h: 0.35,
          fontFace: "Arial",
          fontSize: 13,
          bold: true,
          color: COLORS.blueHeader,
        });
        addSummaryTableToSlide(
          s,
          deck.impRsRows.slice(0, 6),
          `Rata-rata Capaian ${deck.meta.periodTitle}`,
          1.12,
          10.5,
        );
        break;
      }

      case "imprs_table_2": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        s.addText(`${slideMeta.title} (Lanjutan)`, {
          x: 0.6,
          y: 0.38,
          w: 10.6,
          h: 0.75,
          fontFace: "Arial",
          fontSize: 24,
          bold: true,
          color: COLORS.ink,
        });
        addSummaryTableToSlide(
          s,
          deck.impRsRows.slice(6),
          `Rata-rata Capaian ${deck.meta.periodTitle}`,
          1.6,
          10.5,
        );
        s.addText(
          "5. Indikator Manajemen Risiko: FMEA kebersihan di lingkungan UOBK RSUD Al-Mulk (Terintegrasi Risiko)",
          {
            x: 0.6,
            y: 4.95,
            w: 12.13,
            h: 0.45,
            fontFace: "Arial",
            fontSize: 12,
            bold: true,
            color: COLORS.ink,
          },
        );
        break;
      }

      case "imprs_detail": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        const detail = deck.impRsDetails[slideMeta.refIndex ?? 0] || deck.impRsDetails[0];
        s.addText(detail.groupTitle, {
          x: 0.65,
          y: 0.3,
          w: 10.5,
          h: 0.52,
          fontFace: "Arial",
          fontSize: 20,
          bold: true,
          color: COLORS.ink,
        });
        s.addText(`${detail.letterPrefix}${detail.subTitle}`, {
          x: 0.65,
          y: 0.85,
          w: 10.6,
          h: 0.55,
          fontFace: "Arial",
          fontSize: 15,
          bold: true,
          color: COLORS.slate,
        });

        const chartLabels = detail.monthLabels.map((l) =>
          detail.monthLabels.length > 6 ? l.slice(0, 3) : l,
        );
        s.addChart(
          pptx.ChartType.line,
          [
            {
              name: "capaian",
              labels: chartLabels,
              values: detail.monthValues.map((v) => v ?? 0),
            },
            {
              name: "standar",
              labels: chartLabels,
              values: chartLabels.map(() => detail.targetNum),
            },
          ],
          {
            x: 2.3,
            y: 1.5,
            w: 8.73,
            h: 3.05,
            chartColors: [COLORS.blueHeader, "ED7D31"],
            lineDataSymbol: "circle",
            lineSize: 2.5,
            showLegend: true,
            legendPos: "b",
            showTitle: true,
            title: "Capaian",
            titleFontSize: 11,
            valAxisMinVal: 0,
            valAxisMaxVal: 100,
            showValue: true,
            dataLabelFontSize: 9,
          },
        );

        // Left: ANALISA box
        s.addShape("roundRect", {
          x: 0.65,
          y: 4.72,
          w: 5.1,
          h: 2.38,
          fill: { color: COLORS.blueBoxBg },
          line: { color: COLORS.blueHeader, width: 1.5 },
          rectRadius: 0.1,
        });
        s.addShape("roundRect", {
          x: 0.85,
          y: 4.86,
          w: 1.5,
          h: 0.34,
          fill: { color: COLORS.blueHeader },
          line: { color: COLORS.blueHeader, width: 0 },
          rectRadius: 0.06,
        });
        s.addText("ANALISA", {
          x: 0.85,
          y: 4.86,
          w: 1.5,
          h: 0.34,
          fontFace: "Arial",
          fontSize: 10.5,
          bold: true,
          color: COLORS.white,
          align: "center",
        });
        s.addText(detail.analisa, {
          x: 0.85,
          y: 5.3,
          w: 4.7,
          h: 1.7,
          fontFace: "Arial",
          fontSize: 11,
          color: COLORS.ink,
          valign: "top",
          lineSpacingMultiple: 1.25,
        });

        // Right: TINDAK LANJUT box
        s.addShape("roundRect", {
          x: 6.0,
          y: 4.72,
          w: 6.68,
          h: 2.38,
          fill: { color: COLORS.blueBoxBg },
          line: { color: COLORS.blueHeader, width: 1.5 },
          rectRadius: 0.1,
        });
        s.addShape("roundRect", {
          x: 6.2,
          y: 4.86,
          w: 2.0,
          h: 0.34,
          fill: { color: COLORS.blueHeader },
          line: { color: COLORS.blueHeader, width: 0 },
          rectRadius: 0.06,
        });
        s.addText("TINDAK LANJUT", {
          x: 6.2,
          y: 4.86,
          w: 2.0,
          h: 0.34,
          fontFace: "Arial",
          fontSize: 10.5,
          bold: true,
          color: COLORS.white,
          align: "center",
        });
        s.addText(
          detail.tindakLanjut.slice(0, 4).map((t) => ({
            text: `• ${t}`,
            options: { breakLine: true, fontSize: 10.5, color: COLORS.ink, paraSpaceAfter: 4 },
          })),
          {
            x: 6.2,
            y: 5.3,
            w: 6.3,
            h: 1.7,
            fontFace: "Arial",
            valign: "top",
          },
        );
        break;
      }

      case "imprs_fmea": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        s.addText("5. INDIKATOR MANAJEMEN RISIKO", {
          x: 0.65,
          y: 0.45,
          w: 10.5,
          h: 0.65,
          fontFace: "Arial",
          fontSize: 24,
          bold: true,
          color: COLORS.ink,
        });
        s.addText("FMEA kebersihan di lingkungan UOBK RSUD Al-Mulk", {
          x: 0.65,
          y: 1.12,
          w: 10.5,
          h: 0.45,
          fontFace: "Arial",
          fontSize: 17,
          bold: true,
          color: COLORS.emerald,
        });
        const fmeaRows: PptxGenJS.TableRow[] = [
          [
            { text: "No", options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize: 10 } },
            { text: "Unit Pemilik", options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, fontSize: 10 } },
            { text: "Prioritas Risiko", options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, fontSize: 10 } },
            { text: "Aksi Pengendalian", options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, fontSize: 10 } },
            { text: "Status", options: { bold: true, fill: { color: COLORS.blueHeader }, color: COLORS.white, align: "center", fontSize: 10 } },
          ],
          ...deck.safetyAndRisk.priorityRisks.map((r, i): PptxGenJS.TableRow => {
            const fill = i % 2 === 0 ? COLORS.blueRowA : COLORS.blueRowB;
            return [
              { text: String(r.no), options: { bold: true, fill: { color: fill }, align: "center", fontSize: 9.5 } },
              { text: r.unit, options: { bold: true, fill: { color: fill }, fontSize: 9.5 } },
              { text: r.pernyataan, options: { fill: { color: fill }, fontSize: 9.5 } },
              { text: r.kontrol, options: { fill: { color: fill }, fontSize: 9.5 } },
              { text: r.skor, options: { bold: true, fill: { color: fill }, color: COLORS.forest, align: "center", fontSize: 9.5 } },
            ];
          }),
        ];
        s.addTable(fmeaRows, {
          x: 0.65,
          y: 1.75,
          w: 12.03,
          colW: [0.55, 1.9, 3.1, 4.58, 1.9],
          border: { type: "solid", color: COLORS.white, pt: 1 },
          valign: "middle",
          margin: 0.05,
        });
        break;
      }

      case "imp_unit_table": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        s.addText(slideMeta.title, {
          x: 0.46,
          y: 0.45,
          w: 10.7,
          h: 0.85,
          fontFace: "Arial",
          fontSize: 24,
          bold: true,
          color: COLORS.ink,
        });
        const chunk = deck.impUnitChunks[slideMeta.refIndex ?? 0] || [];
        addImpUnitTableToSlide(s, chunk);
        break;
      }

      case "ikp_monitoring": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        const nonZero = deck.safetyAndRisk.ikpCounts.filter((c) => c.jumlah > 0);
        const pieItems =
          nonZero.length > 0
            ? nonZero
            : [{ jenis: "Tidak Ada Insiden (0)", jumlah: 1, colorHex: "CBD5E1" }];
        s.addChart(
          pptx.ChartType.pie,
          [
            {
              name: deck.meta.periodTitle,
              labels: pieItems.map((p) => p.jenis),
              values: pieItems.map((p) => p.jumlah),
            },
          ],
          {
            x: 0.75,
            y: 0.45,
            w: 4.9,
            h: 3.4,
            chartColors: pieItems.map((p) => p.colorHex),
            showTitle: true,
            title: "INSIDEN KESELAMATAN PASIEN",
            titleFontSize: 12,
            showLegend: true,
            legendPos: "r",
            showPercent: true,
          },
        );
        if (imgIkpKemenkes) {
          s.addImage({
            data: imgIkpKemenkes,
            x: 0.75,
            y: 4.0,
            w: 6.1,
            h: 3.1,
            sizing: { type: "contain", w: 6.1, h: 3.1 },
          });
        }
        const details = deck.safetyAndRisk.incidentDetails;
        const c = deck.safetyAndRisk.ikpCounts;
        s.addShape("roundRect", {
          x: 5.95,
          y: 0.45,
          w: 5.3,
          h: 3.9,
          fill: { color: COLORS.white },
          line: { color: COLORS.border, width: 1 },
          rectRadius: 0.1,
        });
        s.addText(
          [
            { text: `Rincian IKP (${deck.meta.periodRange})\n`, options: { bold: true, fontSize: 12, color: COLORS.forest } },
            { text: `Jenis KNC (${c[0]?.jumlah ?? 0}): `, options: { bold: true, fontSize: 10.5 } },
            { text: `${details.knc.length > 0 ? details.knc.join("; ") : "Nihil"}\n\n`, options: { fontSize: 10.5 } },
            { text: `Jenis KTC (${c[1]?.jumlah ?? 0}): `, options: { bold: true, fontSize: 10.5 } },
            { text: `${details.ktc.length > 0 ? details.ktc.join("; ") : "Nihil"}\n\n`, options: { fontSize: 10.5 } },
            { text: `Jenis KTD (${c[2]?.jumlah ?? 0}): `, options: { bold: true, fontSize: 10.5 } },
            { text: `${details.ktd.length > 0 ? details.ktd.join("; ") : "Nihil"}\n\n`, options: { fontSize: 10.5 } },
            { text: `Jenis KPC (${c[3]?.jumlah ?? 0}): `, options: { bold: true, fontSize: 10.5 } },
            { text: `${details.kpc.length > 0 ? details.kpc.slice(0, 3).join("; ") : "Nihil"}`, options: { fontSize: 10.5 } },
          ],
          { x: 6.15, y: 0.62, w: 4.9, h: 3.55, fontFace: "Arial", valign: "top", color: COLORS.ink },
        );

        s.addShape("roundRect", {
          x: 7.2,
          y: 4.6,
          w: 5.4,
          h: 2.35,
          fill: { color: COLORS.blueRowB },
          line: { color: COLORS.border, width: 0.75 },
          rectRadius: 0.08,
        });
        s.addText(
          `Budaya Keselamatan: ${deck.safetyAndRisk.budayaScoreText}\n${deck.safetyAndRisk.ikpAnalisa}`,
          {
            x: 7.38,
            y: 4.75,
            w: 5.05,
            h: 2.05,
            fontFace: "Arial",
            fontSize: 10.5,
            color: COLORS.ink,
            valign: "top",
          },
        );
        break;
      }

      case "alur_ikp": {
        applyWaveBackground(s, bgWaves, logoRs, true);
        s.addText("ALUR PELAPORAN INSIDEN INTERNAL", {
          x: 0.65,
          y: 0.35,
          w: 10.6,
          h: 0.85,
          fontFace: "Arial",
          fontSize: 26,
          bold: true,
          color: COLORS.ink,
          align: "center",
        });
        if (imgAlurIkp) {
          s.addImage({
            data: imgAlurIkp,
            x: 2.55,
            y: 1.45,
            w: 8.2,
            h: 5.65,
            sizing: { type: "contain", w: 8.2, h: 5.65 },
          });
        }
        break;
      }

      default: {
        // closing
        applyWaveBackground(s, bgWaves, logoRs, true);
        s.addText("Terima kasih ………………..", {
          x: 0.8,
          y: 2.45,
          w: 11.7,
          h: 1.4,
          fontFace: "Arial",
          fontSize: 40,
          bold: true,
          color: COLORS.ink,
          align: "center",
          valign: "middle",
        });
        s.addText(
          `Komite Mutu UOBK RSUD Al-Mulk Kota Sukabumi\n${deck.meta.periodTitle} (${deck.meta.periodRange}) · Mengetahui: ${deck.meta.direkturNama}`,
          {
            x: 1.2,
            y: 4.05,
            w: 10.9,
            h: 0.9,
            fontFace: "Arial",
            fontSize: 13,
            bold: true,
            color: COLORS.emerald,
            align: "center",
          },
        );
        break;
      }
    }

    s.addNotes(slideMeta.speakerNotes);
  }

  const rawOutput = await pptx.write({ outputType: "nodebuffer" });
  return Buffer.isBuffer(rawOutput) ? rawOutput : Buffer.from(rawOutput as ArrayBuffer);
}
