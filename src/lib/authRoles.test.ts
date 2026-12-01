import test from "node:test";
import assert from "node:assert/strict";
import {
  getRolePermissions,
  isPublicRoute,
  normalizeAppRole,
  SETTINGS_DENIED_MESSAGE,
} from "./rolePermissions";
import {
  createSessionToken,
  verifySessionToken,
  verifyTimMutuPasscode,
} from "./serverAuth";

test("rolePermissions accurately differentiates Tim Mutu and PIC Data Mutu access", () => {
  const timMutu = getRolePermissions("TIM_MUTU");
  assert.equal(timMutu.canAccessSettings, true);
  assert.equal(timMutu.canManageRooms, true);
  assert.equal(timMutu.canManageProfiles, true);
  assert.equal(timMutu.displayName, "Tim Mutu RS");

  const picMutu = getRolePermissions("PIC_DATA_MUTU");
  assert.equal(picMutu.canAccessSettings, false);
  assert.equal(picMutu.canManageRooms, false);
  assert.equal(picMutu.canManageProfiles, false);
  assert.equal(picMutu.displayName, "PIC Data Mutu");

  const guest = getRolePermissions(null);
  assert.equal(guest.canAccessSettings, false);
  assert.equal(guest.canManageRooms, false);
  assert.equal(guest.canManageProfiles, false);

  assert.equal(normalizeAppRole("ADMIN_MUTU"), "TIM_MUTU");
  assert.equal(normalizeAppRole("PETUGAS_UNIT"), "PIC_DATA_MUTU");
  assert.equal(normalizeAppRole("UNKNOWN"), null);

  assert.equal(isPublicRoute("/"), true);
  assert.equal(isPublicRoute("/login"), true);
  assert.equal(isPublicRoute("/dashboard"), false);
  assert.equal(isPublicRoute("/pengaturan"), false);
  assert.match(SETTINGS_DENIED_MESSAGE, /Hanya Tim Mutu/i);
});

test("verifyTimMutuPasscode validates default hash and environment override safely", () => {
  assert.equal(verifyTimMutuPasscode("Tim Mutu RSAM", ""), true);
  assert.equal(verifyTimMutuPasscode("  Tim Mutu RSAM  ", ""), true);
  assert.equal(verifyTimMutuPasscode("tim mutu rsam", ""), false);
  assert.equal(verifyTimMutuPasscode("Salah Password", ""), false);
  assert.equal(verifyTimMutuPasscode("", ""), false);

  // Environment override takes precedence when configured
  assert.equal(verifyTimMutuPasscode("CustomSecret2026", "CustomSecret2026"), true);
  assert.equal(verifyTimMutuPasscode("Tim Mutu RSAM", "CustomSecret2026"), false);
});

test("createSessionToken and verifySessionToken issue and validate tamper-proof tokens", () => {
  const timToken = createSessionToken("TIM_MUTU");
  const picToken = createSessionToken("PIC_DATA_MUTU");

  assert.deepEqual(verifySessionToken(timToken), { valid: true, role: "TIM_MUTU" });
  assert.deepEqual(verifySessionToken(picToken), { valid: true, role: "PIC_DATA_MUTU" });

  // Tampered signature must fail
  const [payload, sig] = timToken.split(".");
  const tampered = `${payload}.${sig.slice(0, -1)}${sig.endsWith("A") ? "B" : "A"}`;
  assert.deepEqual(verifySessionToken(tampered), { valid: false });
  assert.deepEqual(verifySessionToken("invalid-token"), { valid: false });
  assert.deepEqual(verifySessionToken(null), { valid: false });
});
