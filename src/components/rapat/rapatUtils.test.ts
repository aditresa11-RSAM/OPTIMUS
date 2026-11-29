import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_DIREKTUR_NAME,
  DEFAULT_DIREKTUR_NIP,
  formatIndonesianDateLong,
  formatIndonesianDateWithDay,
  buildAttendanceRows,
  SEED_RAPAT_RECORDS,
} from "./rapatUtils";

test("uses updated Director name and NIP for UOBK RSUD Al-Mulk", () => {
  assert.equal(DEFAULT_DIREKTUR_NAME, "Dr. Deni Purnama, S.Kep., MKM., FISQua");
  assert.equal(DEFAULT_DIREKTUR_NIP, "19801109 200312 1 002");
  assert.equal(SEED_RAPAT_RECORDS[0].direkturNama, "Dr. Deni Purnama, S.Kep., MKM., FISQua");
  assert.equal(SEED_RAPAT_RECORDS[0].direkturNip, "19801109 200312 1 002");
});

test("formats Indonesian dates with and without day name accurately", () => {
  assert.equal(formatIndonesianDateLong("2023-04-11"), "11 April 2023");
  assert.equal(formatIndonesianDateWithDay("2023-04-12"), "Rabu / 12 April 2023");
});

test("builds at least 14 attendance rows with alternating zig-zag signature placement", () => {
  const rows = buildAttendanceRows([
    { id: "1", nama: "dr. Nurul Iman", unit: "Ketua PPI" },
    { id: "2", nama: "Wiwin. K", unit: "Sub Komite Mutu" },
  ]);
  assert.equal(rows.length, 14);
  assert.equal(rows[0].no, 1);
  assert.equal(rows[0].zigZagSide, "left");
  assert.equal(rows[0].nama, "dr. Nurul Iman");
  assert.equal(rows[1].no, 2);
  assert.equal(rows[1].zigZagSide, "right");
  assert.equal(rows[1].nama, "Wiwin. K");
  assert.equal(rows[13].no, 14);
  assert.equal(rows[13].zigZagSide, "right");
  assert.equal(rows[13].nama, "");
});
