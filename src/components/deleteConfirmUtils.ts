export interface DeleteButtonInspectMeta {
  isDisabled: boolean;
  isInsideConfirmModal: boolean;
  skipGlobalConfirm: boolean;
  hasConfirmDeleteAttr: boolean;
  hasTrashIcon: boolean;
}

export interface DeleteCopyInput {
  title?: string | null;
  ariaLabel?: string | null;
  rowLabel?: string | null;
}

export interface DeleteConfirmCopy {
  heading: string;
  message: string;
  detail: string | null;
}

/**
 * Selector matching Lucide Trash / Trash2 SVG icons rendered across the app.
 */
export const TRASH_ICON_SELECTOR =
  "svg.lucide-trash-2, svg.lucide-trash2, svg.lucide-trash";

/**
 * Decides whether a clicked button should be intercepted by the global
 * "Ya / Tidak" delete confirmation dialog before executing its onClick handler.
 */
export function shouldInterceptDeleteButton(
  meta: DeleteButtonInspectMeta,
): boolean {
  if (meta.isDisabled) return false;
  if (meta.isInsideConfirmModal) return false;
  if (meta.skipGlobalConfirm) return false;
  return meta.hasConfirmDeleteAttr || meta.hasTrashIcon;
}

/**
 * Builds clean Indonesian confirmation copy based on button metadata and optional table row context.
 */
export function buildDeleteConfirmCopy(input: DeleteCopyInput): DeleteConfirmCopy {
  const rawLabel = (input.ariaLabel || input.title || "").trim();
  const cleanRow = (input.rowLabel || "").trim();

  if (rawLabel && !/^hapus(\s+(baris|data|data ini|item))?$/i.test(rawLabel)) {
    const normalized = rawLabel.replace(/^hapus\s+/i, "").trim();
    return {
      heading: "Konfirmasi Hapus Data",
      message: `Apakah Anda yakin ingin menghapus ${normalized}?`,
      detail: cleanRow || null,
    };
  }

  return {
    heading: "Konfirmasi Hapus Data",
    message: "Apakah Anda yakin ingin menghapus data ini?",
    detail: cleanRow || null,
  };
}
