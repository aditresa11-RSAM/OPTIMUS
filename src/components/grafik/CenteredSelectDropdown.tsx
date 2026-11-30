import React, { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface SelectDropdownOption {
  value: string;
  label: string;
}

interface CenteredSelectDropdownProps {
  label: string;
  ariaLabel: string;
  value: string;
  options: SelectDropdownOption[];
  onChange?: (value: string) => void;
  disabled?: boolean;
  testId?: string;
}

export const CenteredSelectDropdown: React.FC<CenteredSelectDropdownProps> = ({
  label,
  ariaLabel,
  value,
  options,
  onChange,
  disabled = false,
  testId,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedOption =
    options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (nextValue: string) => {
    setOpen(false);
    if (onChange && nextValue !== value) {
      onChange(nextValue);
    }
  };

  return (
    <div ref={containerRef} className="flex flex-col gap-1.5 min-w-0 relative">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center select-none">
        {label}
      </span>

      <div className="relative w-full">
        <button
          type="button"
          data-testid={testId}
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          disabled={disabled}
          onClick={() => {
            if (!disabled) setOpen((prev) => !prev);
          }}
          className={`w-full h-[42px] px-9 rounded-xl border text-xs font-bold shadow-3xs transition-all flex items-center justify-center relative outline-none ${
            disabled
              ? "bg-gray-100 border-gray-200 text-gray-400 opacity-60 cursor-not-allowed"
              : open
                ? "bg-white border-[#10a37f] ring-2 ring-emerald-500/20 text-gray-800 cursor-pointer"
                : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-white hover:border-emerald-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-[#10a37f] cursor-pointer"
          }`}
        >
          <span className="block w-full text-center truncate">
            {selectedOption?.label ?? value}
          </span>
          <ChevronDown
            size={15}
            className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 transition-transform duration-150 ${
              disabled
                ? "text-gray-400"
                : open
                  ? "rotate-180 text-[#10a37f]"
                  : "text-slate-600"
            }`}
          />
        </button>

        {open && !disabled && (
          <div
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 bg-white border border-emerald-200/80 rounded-xl shadow-[0_12px_30px_rgba(15,23,42,0.12)] py-1.5 max-h-64 overflow-y-auto ultra-thin-scrollbar"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full px-4 py-2 text-xs text-center flex items-center justify-center transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#10a37f] text-white font-extrabold"
                      : "text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-800"
                  }`}
                >
                  <span className="block w-full text-center truncate">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
