import type { NextApiRequest, NextApiResponse } from "next";
import { createSessionToken, verifyTimMutuPasscode } from "@/lib/serverAuth";
import type { AppUserRole } from "@/lib/rolePermissions";

interface LoginResponse {
  ok: boolean;
  role?: AppUserRole;
  token?: string;
  error?: string;
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<LoginResponse>,
) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const role = body.role;

  if (role === "PIC_DATA_MUTU") {
    const token = createSessionToken("PIC_DATA_MUTU");
    return res.status(200).json({
      ok: true,
      role: "PIC_DATA_MUTU",
      token,
    });
  }

  if (role === "TIM_MUTU") {
    const password = typeof body.password === "string" ? body.password : "";
    if (!password.trim()) {
      return res.status(400).json({
        ok: false,
        error: "Masukkan kata sandi Tim Mutu terlebih dahulu.",
      });
    }

    const isValid = verifyTimMutuPasscode(password);
    if (!isValid) {
      return res.status(401).json({
        ok: false,
        error: "Kata sandi Tim Mutu tidak sesuai. Silakan periksa kembali.",
      });
    }

    const token = createSessionToken("TIM_MUTU");
    return res.status(200).json({
      ok: true,
      role: "TIM_MUTU",
      token,
    });
  }

  return res.status(400).json({
    ok: false,
    error: "Peran akses tidak dikenali.",
  });
}
