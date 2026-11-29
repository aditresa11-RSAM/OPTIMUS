import React, { useRef, useCallback } from "react";
import {
  LayoutGrid,
  FileText,
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  RotateCcw,
} from "lucide-react";
import {
  MIN_REPORT_ZOOM,
  MAX_REPORT_ZOOM,
  ReportPageLayoutMode,
  zoomToSliderRatio,
  sliderRatioToZoom,
} from "./reportViewerZoom";

interface ReportFloatingControlBarProps {
  layoutMode: ReportPageLayoutMode;
  zoom: number;
  isFullscreen: boolean;
  onChangeLayoutMode: (mode: ReportPageLayoutMode) => void;
  onToggleFullscreen: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onChangeZoom: (nextZoom: number) => void;
  onResetView: () => void;
}

export const ReportFloatingControlBar: React.FC<ReportFloatingControlBarProps> = ({
  layoutMode,
  zoom,
  isFullscreen,
  onChangeLayoutMode,
  onToggleFullscreen,
  onZoomIn,
  onZoomOut,
  onChangeZoom,
  onResetView,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const ratio = zoomToSliderRatio(zoom);
  const fillPct = Math.round(ratio * 1000) / 10;

  const updateZoomFromClientY = useCallback(
    (clientY: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      if (rect.height <= 0) return;
      // Top of track = 1 (MAX_REPORT_ZOOM), bottom of track = 0 (MIN_REPORT_ZOOM)
      const nextRatio = 1 - (clientY - rect.top) / rect.height;
      onChangeZoom(sliderRatioToZoom(nextRatio));
    },
    [onChangeZoom],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateZoomFromClientY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateZoomFromClientY(e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      onZoomIn();
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      onZoomOut();
    } else if (e.key === "Home") {
      e.preventDefault();
      onChangeZoom(MIN_REPORT_ZOOM);
    } else if (e.key === "End") {
      e.preventDefault();
      onChangeZoom(MAX_REPORT_ZOOM);
    }
  };

  return (
    <aside
      aria-label="Kontrol tampilan laporan"
      data-testid="report-floating-controls"
      className="no-print select-none flex flex-col items-center gap-1 w-[36px] py-2 px-1 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_24px_rgba(15,23,42,0.16)]"
    >
      {/* 1. 2 Halaman Berdampingan (Spread / Grid Mode) */}
      <button
        type="button"
        onClick={() => onChangeLayoutMode("double")}
        aria-label="Tampilan 2 halaman berdampingan"
        aria-pressed={layoutMode === "double"}
        title="2 Halaman Berdampingan"
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
          layoutMode === "double"
            ? "bg-[#10a37f] text-white shadow-[0_3px_8px_rgba(16,163,127,0.38)]"
            : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        }`}
      >
        <LayoutGrid size={14} strokeWidth={2.1} />
      </button>

      {/* 2. 1 Halaman Tunggal */}
      <button
        type="button"
        onClick={() => onChangeLayoutMode("single")}
        aria-label="Tampilan 1 halaman"
        aria-pressed={layoutMode === "single"}
        title="1 Halaman Tunggal"
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
          layoutMode === "single"
            ? "bg-[#10a37f] text-white shadow-[0_3px_8px_rgba(16,163,127,0.38)]"
            : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        }`}
      >
        <FileText size={14} strokeWidth={2.1} />
      </button>

      {/* 3. Fullscreen / Expand Canvas Toggle */}
      <button
        type="button"
        onClick={onToggleFullscreen}
        aria-label={isFullscreen ? "Keluar layar penuh" : "Layar penuh"}
        aria-pressed={isFullscreen}
        title={isFullscreen ? "Keluar Layar Penuh (Esc)" : "Mode Layar Penuh"}
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
          isFullscreen
            ? "bg-slate-800 text-white shadow-xs"
            : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        }`}
      >
        {isFullscreen ? (
          <Minimize2 size={13} strokeWidth={2.1} />
        ) : (
          <Maximize2 size={13} strokeWidth={2.1} />
        )}
      </button>

      <div className="w-4 h-px bg-slate-200/90 my-0.5" />

      {/* 4. Zoom In (+) */}
      <button
        type="button"
        onClick={onZoomIn}
        disabled={zoom >= MAX_REPORT_ZOOM}
        aria-label="Perbesar laporan"
        title="Perbesar (+5%)"
        className="w-6 h-6 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <Plus size={13} strokeWidth={2.4} />
      </button>

      {/* 5. Vertical Zoom Slider */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Skala zoom laporan"
        aria-orientation="vertical"
        aria-valuemin={MIN_REPORT_ZOOM}
        aria-valuemax={MAX_REPORT_ZOOM}
        aria-valuenow={zoom}
        aria-valuetext={`${zoom}%`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleSliderKeyDown}
        className="relative h-[92px] w-5 flex items-center justify-center cursor-pointer touch-none outline-none focus-visible:ring-2 focus-visible:ring-[#10a37f] rounded-full my-0.5"
      >
        {/* Background vertical rail */}
        <div className="relative w-[2.5px] h-full rounded-full bg-slate-200 overflow-hidden">
          {/* Active emerald fill from bottom */}
          <div
            className="absolute bottom-0 left-0 right-0 bg-[#10a37f] rounded-full"
            style={{ height: `${fillPct}%` }}
          />
        </div>
        {/* Emerald circular thumb with crisp white ring */}
        <div
          className="pointer-events-none absolute left-1/2 w-2.5 h-2.5 rounded-full bg-[#10a37f] ring-2 ring-white shadow-[0_1px_5px_rgba(16,163,127,0.45)]"
          style={{
            bottom: `${fillPct}%`,
            transform: "translate(-50%, 50%)",
          }}
        />
      </div>

      {/* 6. Zoom Out (-) */}
      <button
        type="button"
        onClick={onZoomOut}
        disabled={zoom <= MIN_REPORT_ZOOM}
        aria-label="Perkecil laporan"
        title="Perkecil (-5%)"
        className="w-6 h-6 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <Minus size={13} strokeWidth={2.4} />
      </button>

      {/* 7. Zoom Percentage Readout */}
      <span
        data-testid="report-zoom-percent"
        className="text-[9.5px] font-bold text-slate-600 tabular-nums tracking-tight py-0.5"
      >
        {zoom}%
      </span>

      <div className="w-4 h-px bg-slate-200/90 my-0.5" />

      {/* 8. Reset View */}
      <button
        type="button"
        onClick={onResetView}
        aria-label="Reset zoom tampilan"
        title="Reset ke Ukuran Optimal"
        className="w-6 h-6 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <RotateCcw size={12.5} strokeWidth={2.2} />
      </button>
    </aside>
  );
};
