import test from "node:test";
import assert from "node:assert/strict";
import {
  shouldInterceptDeleteButton,
  buildDeleteConfirmCopy,
} from "./deleteConfirmUtils";

test("intercepts enabled buttons with trash icons or explicit confirm attribute", () => {
  assert.equal(
    shouldInterceptDeleteButton({
      isDisabled: false,
      isInsideConfirmModal: false,
      skipGlobalConfirm: false,
      hasConfirmDeleteAttr: false,
      hasTrashIcon: true,
    }),
    true,
  );

  assert.equal(
    shouldInterceptDeleteButton({
      isDisabled: false,
      isInsideConfirmModal: false,
      skipGlobalConfirm: false,
      hasConfirmDeleteAttr: true,
      hasTrashIcon: false,
    }),
    true,
  );
});

test("skips disabled, opted-out, modal-internal, and non-trash buttons", () => {
  assert.equal(
    shouldInterceptDeleteButton({
      isDisabled: true,
      isInsideConfirmModal: false,
      skipGlobalConfirm: false,
      hasConfirmDeleteAttr: false,
      hasTrashIcon: true,
    }),
    false,
  );

  assert.equal(
    shouldInterceptDeleteButton({
      isDisabled: false,
      isInsideConfirmModal: true,
      skipGlobalConfirm: false,
      hasConfirmDeleteAttr: true,
      hasTrashIcon: true,
    }),
    false,
  );

  assert.equal(
    shouldInterceptDeleteButton({
      isDisabled: false,
      isInsideConfirmModal: false,
      skipGlobalConfirm: true,
      hasConfirmDeleteAttr: false,
      hasTrashIcon: true,
    }),
    false,
  );

  assert.equal(
    shouldInterceptDeleteButton({
      isDisabled: false,
      isInsideConfirmModal: false,
      skipGlobalConfirm: false,
      hasConfirmDeleteAttr: false,
      hasTrashIcon: false,
    }),
    false,
  );
});

test("builds clean Indonesian confirmation copy with optional context", () => {
  const generic = buildDeleteConfirmCopy({ title: "Hapus Baris" });
  assert.equal(generic.heading, "Konfirmasi Hapus Data");
  assert.equal(generic.message, "Apakah Anda yakin ingin menghapus data ini?");
  assert.equal(generic.detail, null);

  const specific = buildDeleteConfirmCopy({
    ariaLabel: "Hapus unit IGD",
    rowLabel: "Baris #1 — Ahmad",
  });
  assert.equal(specific.message, "Apakah Anda yakin ingin menghapus unit IGD?");
  assert.equal(specific.detail, "Baris #1 — Ahmad");
});
