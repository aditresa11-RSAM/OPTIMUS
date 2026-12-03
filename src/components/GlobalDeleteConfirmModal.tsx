import React, { useEffect, useRef, useState, useCallback } from "react";
import { Trash2, X } from "lucide-react";
import {
  TRASH_ICON_SELECTOR,
  shouldInterceptDeleteButton,
  buildDeleteConfirmCopy,
  DeleteConfirmCopy,
} from "./deleteConfirmUtils";

interface PendingDeleteAction {
  button: HTMLButtonElement;
  copy: DeleteConfirmCopy;
}

function extractRowContextLabel(button: HTMLButtonElement): string | null {
  const row = button.closest("tr");
  if (!row) return null;

  // Prefer the first filled patient/name text input in the row if present
  const textInput = row.querySelector<HTMLInputElement>(
    'input[type="text"]:not([readonly])',
  );
  const inputVal = textInput?.value?.trim();
  if (inputVal) {
    return inputVal.length > 60 ? `${inputVal.slice(0, 57)}...` : inputVal;
  }

  return null;
}

export default function GlobalDeleteConfirmModal() {
  const [pending, setPending] = useState<PendingDeleteAction | null>(null);
  const bypassButtonRef = useRef<HTMLButtonElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  const closeModal = useCallback(() => {
    setPending(null);
  }, []);

  const handleConfirmYes = useCallback(() => {
    if (!pending) return;
    const targetButton = pending.button;
    setPending(null);

    if (!targetButton.isConnected || targetButton.disabled) return;
    bypassButtonRef.current = targetButton;
    try {
      targetButton.click();
    } finally {
      if (bypassButtonRef.current === targetButton) {
        bypassButtonRef.current = null;
      }
    }
  }, [pending]);

  useEffect(() => {
    const handleDocumentClickCapture = (event: MouseEvent) => {
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) return;

      const button = rawTarget.closest("button");
      if (!(button instanceof HTMLButtonElement)) return;

      // Allow the replayed click after user clicked "Ya"
      if (bypassButtonRef.current === button) {
        bypassButtonRef.current = null;
        return;
      }

      const isInsideConfirmModal = Boolean(
        button.closest('[data-global-delete-confirm-modal="true"]'),
      );
      const skipGlobalConfirm =
        button.getAttribute("data-skip-global-delete-confirm") === "true";
      const hasConfirmDeleteAttr =
        button.getAttribute("data-confirm-delete") === "true";
      const hasTrashIcon = Boolean(button.querySelector(TRASH_ICON_SELECTOR));

      const shouldIntercept = shouldInterceptDeleteButton({
        isDisabled: button.disabled,
        isInsideConfirmModal,
        skipGlobalConfirm,
        hasConfirmDeleteAttr,
        hasTrashIcon,
      });

      if (!shouldIntercept) return;

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      const copy = buildDeleteConfirmCopy({
        title: button.getAttribute("title"),
        ariaLabel: button.getAttribute("aria-label"),
        rowLabel: extractRowContextLabel(button),
      });

      setPending({ button, copy });
    };

    document.addEventListener("click", handleDocumentClickCapture, true);
    return () => {
      document.removeEventListener("click", handleDocumentClickCapture, true);
    };
  }, []);

  // Keyboard Escape dismissal & initial safe focus on "Tidak"
  useEffect(() => {
    if (!pending) return;
    cancelBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pending, closeModal]);

  if (!pending) return null;

  return (
    <div
      data-global-delete-confirm-modal="true"
      data-testid="global-delete-confirm-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="global-delete-confirm-title"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="bg-white rounded-[24px] border border-rose-100 shadow-[0_24px_60px_rgba(15,23,42,0.28)] w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
        <div className="bg-rose-600 px-5 py-4 flex items-center justify-between text-white">
          <h3
            id="global-delete-confirm-title"
            className="font-extrabold text-sm md:text-base tracking-wide flex items-center gap-2"
          >
            <Trash2 size={17} />
            {pending.copy.heading}
          </h3>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Tutup dialog konfirmasi"
            className="text-white/80 hover:text-white hover:bg-white/15 p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center mx-auto text-rose-600">
            <Trash2 size={22} />
          </div>
          <p className="font-bold text-slate-800 text-[13px] sm:text-sm leading-relaxed sm:whitespace-nowrap">
            {pending.copy.message}
          </p>
          {pending.copy.detail && (
            <div className="inline-block max-w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 truncate">
              {pending.copy.detail}
            </div>
          )}
          <p className="text-[11px] font-medium text-slate-500">
            Pilih <span className="font-bold text-rose-600">Ya</span> untuk menghapus atau{" "}
            <span className="font-bold text-slate-700">Tidak</span> untuk membatalkan.
          </p>
        </div>

        <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            data-testid="confirm-delete-no"
            onClick={closeModal}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-extrabold transition-colors cursor-pointer"
          >
            Tidak
          </button>
          <button
            type="button"
            data-testid="confirm-delete-yes"
            onClick={handleConfirmYes}
            className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-md shadow-rose-600/20 transition-colors cursor-pointer"
          >
            Ya
          </button>
        </div>
      </div>
    </div>
  );
}
