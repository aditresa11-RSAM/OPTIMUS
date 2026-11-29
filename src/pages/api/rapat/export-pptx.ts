import type { NextApiRequest, NextApiResponse } from "next";
import { PresentationDeckPayload } from "@/components/rapat/rapatPresentationBuilder";
import { generateRapatPptxBuffer } from "@/lib/rapatPptxGenerator";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "4mb",
    },
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = req.body as { deck?: PresentationDeckPayload } | undefined;
    const deck = body?.deck;

    if (!deck || !deck.meta || !Array.isArray(deck.slides) || deck.slides.length < 10) {
      return res.status(400).json({ error: "Payload presentasi tidak lengkap." });
    }

    const pptxBuffer = await generateRapatPptxBuffer(deck);
    const safeFileName = (deck.meta.fileName || "Presentasi_Capaian_Mutu.pptx").replace(
      /[^a-zA-Z0-9._-]/g,
      "_",
    );

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    );
    res.setHeader("Content-Disposition", `attachment; filename="${safeFileName}"`);
    res.setHeader("Content-Length", String(pptxBuffer.length));
    return res.status(200).send(pptxBuffer);
  } catch (err) {
    console.error("Failed generating PPTX presentation:", err);
    return res.status(500).json({ error: "Gagal membuat file PowerPoint (.pptx)." });
  }
}
