import crypto from "crypto";
import type { AppUserRole } from "./rolePermissions";

const DEFAULT_PASSCODE_SALT = "rsam-optimus-tim-mutu-v1";
const DEFAULT_PASSCODE_DIGEST =
  "a72fca0027700acb300a778a52da7f1131630a51399c9afc69dcde4bd1c8eb24";

const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

declare global {
  var __OPTIMUS_SESSION_SECRET__: Buffer | undefined;
}

function getSessionSecret(): Buffer {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash("sha256").update(envSecret, "utf8").digest();
  }
  if (!globalThis.__OPTIMUS_SESSION_SECRET__) {
    globalThis.__OPTIMUS_SESSION_SECRET__ = crypto.randomBytes(32);
  }
  return globalThis.__OPTIMUS_SESSION_SECRET__;
}

export function verifyTimMutuPasscode(
  inputPasscode: string,
  envPasscodeOverride?: string,
): boolean {
  if (typeof inputPasscode !== "string") return false;
  const candidate = inputPasscode.trim();
  if (!candidate) return false;

  const configuredOverride =
    typeof envPasscodeOverride === "string"
      ? envPasscodeOverride.trim()
      : (process.env.TIM_MUTU_PASSCODE || "").trim();

  if (configuredOverride.length > 0) {
    const candidateHash = crypto.scryptSync(candidate, DEFAULT_PASSCODE_SALT, 32);
    const expectedHash = crypto.scryptSync(
      configuredOverride,
      DEFAULT_PASSCODE_SALT,
      32,
    );
    return crypto.timingSafeEqual(candidateHash, expectedHash);
  }

  const candidateKey = crypto.scryptSync(candidate, DEFAULT_PASSCODE_SALT, 32);
  const expectedKey = Buffer.from(DEFAULT_PASSCODE_DIGEST, "hex");
  if (candidateKey.length !== expectedKey.length) return false;
  return crypto.timingSafeEqual(candidateKey, expectedKey);
}

interface SessionPayload {
  role: AppUserRole;
  iat: number;
  exp: number;
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload, "utf8")
    .digest("base64url");
}

export function createSessionToken(role: AppUserRole): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    role,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null,
): { valid: boolean; role?: AppUserRole } {
  if (!token || typeof token !== "string") {
    return { valid: false };
  }
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };

  const [encoded, signature] = parts;
  if (!encoded || !signature) return { valid: false };

  const expectedSig = signPayload(encoded);
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return { valid: false };
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return { valid: false };

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (
      (decoded.role !== "TIM_MUTU" && decoded.role !== "PIC_DATA_MUTU") ||
      typeof decoded.exp !== "number" ||
      decoded.exp < now
    ) {
      return { valid: false };
    }
    return { valid: true, role: decoded.role };
  } catch {
    return { valid: false };
  }
}
