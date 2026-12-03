import React from "react";

export interface TableCellSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  extraOption?: string;
  className?: string;
  ariaLabel?: string;
}

/**
 * Arrowless native dropdown for table cells:
 * Displays clean centered text (zero native browser arrow across all engines)
 * while stretching an invisible native <select> over the entire cell so clicking
 * anywhere opens the dropdown seamlessly without clipping inside scrollable tables.
 */
export default function TableCellSelect({
  value,
  onChange,
  options,
  placeholder = "Pilih...",
  extraOption,
  className = "text-xs font-bold text-slate-800",
  ariaLabel,
}: TableCellSelectProps) {
  const hasValue = Boolean(value && value.trim() !== "");

  return (
    <div className="relative w-full min-h-[32px] flex items-center justify-center cursor-pointer rounded-md hover:bg-emerald-50/40 focus-within:ring-1 focus-within:ring-emerald-400 transition-colors px-1.5 py-1">
      <span
        className={`block w-full text-center leading-snug select-none pointer-events-none ${
          hasValue ? className : "text-xs font-medium text-slate-400"
        }`}
      >
        {hasValue ? value : placeholder}
      </span>
      <select
        aria-label={ariaLabel || placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer appearance-none select-no-arrow"
      >
        <option value="" className="text-slate-500 bg-white">
          {placeholder}
        </option>
        {extraOption && !options.includes(extraOption) && (
          <option value={extraOption} className="text-slate-800 bg-white">
            {extraOption}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt} value={opt} className="text-slate-800 bg-white">
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
