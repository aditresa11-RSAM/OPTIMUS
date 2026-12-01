import type { NextApiRequest, NextApiResponse } from "next";
import { verifySessionToken } from "@/lib/serverAuth";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ valid: false, error: "Method not allowed" });
  }

  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : "";

  const verified = verifySessionToken(token);
  if (!verified.valid || !verified.role) {
    return res.status(401).json({ valid: false });
  }

  return res.status(200).json({ valid: true, role: verified.role });
}
