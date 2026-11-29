import React from "react";

export interface MinimalIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

const baseSvgProps = (size: number | string = 20, className = ""): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.15,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className,
  "aria-hidden": true,
});

/** 1. Dashboard — Rounded 2x2 grid with signature open-contour top-right block */
export function DashboardMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2.3" />
      <path d="M20.5 7.1V5.8C20.5 4.53 19.47 3.5 18.2 3.5H15.6C14.33 3.5 13.3 4.53 13.3 5.8V8.4C13.3 9.67 14.33 10.7 15.6 10.7H18.4" />
      <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2.3" />
      <rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2.3" />
    </svg>
  );
}

/** 2. Profil Indikator — Rounded clipboard with signature open right wall & unequal rounded menu bars */
export function ProfilIndikatorMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <rect x="8" y="3.2" width="8" height="3.2" rx="1.6" />
      <path d="M8 4.8H6.6C5.16 4.8 4 5.96 4 7.4V18.1C4 19.54 5.16 20.7 6.6 20.7H17.4C18.84 20.7 20 19.54 20 18.1V13.2" />
      <path d="M16 4.8H17.4C18.84 4.8 20 5.96 20 7.4V9.3" />
      <line x1="8.2" y1="11.6" x2="15.8" y2="11.6" />
      <line x1="8.2" y1="15.6" x2="13.4" y2="15.6" />
    </svg>
  );
}

/** 3. Input Data — Open-contour rounded card with minimalist rounded monoline pen */
export function InputDataMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M12.2 4.5H6.8C5.25 4.5 4 5.75 4 7.3V17.2C4 18.75 5.25 20 6.8 20H16.7C18.25 20 19.5 18.75 19.5 17.2V12.4" />
      <path d="M16.7 3.9C17.5 3.1 18.8 3.1 19.6 3.9C20.4 4.7 20.4 6 19.6 6.8L12.4 14L9.2 14.8L10 11.6L16.7 3.9Z" />
    </svg>
  );
}

/** 4. Grafik Capaian — Open-contour rounded chart frame with smooth rising trend line */
export function GrafikCapaianMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M19.5 13.8V17.2C19.5 18.75 18.25 20 16.7 20H6.8C5.25 20 4 18.75 4 17.2V6.8C4 5.25 5.25 4 6.8 4H12.5" />
      <path d="M7.6 15.2L11.1 11.4L14.1 13.6L19.2 7.6" />
      <path d="M15.8 7.6H19.2V11" />
    </svg>
  );
}

/** 5. Laporan Mutu — Rounded document with folded corner, open right-wall gap & clean rounded lines */
export function LaporanMutuMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M19 13.6V8.8L13.7 3.5H7.2C5.71 3.5 4.5 4.71 4.5 6.2V17.8C4.5 19.29 5.71 20.5 7.2 20.5H16.3C17.79 20.5 19 19.29 19 17.8" />
      <path d="M13.5 3.8V7.6C13.5 8.37 14.13 9 14.9 9H18.7" />
      <line x1="8.3" y1="12.6" x2="15.2" y2="12.6" />
      <line x1="8.3" y1="16.2" x2="13.1" y2="16.2" />
    </svg>
  );
}

/** 6. Insiden Pasien (IKP) — Soft-radius alert bell/triangle with open right contour & exclamation */
export function IkpMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M18.6 13.5L14.15 5.5C13.2 3.8 10.8 3.8 9.85 5.5L3.9 16.2C2.98 17.85 4.17 19.9 6.05 19.9H17.95C19.83 19.9 21.02 17.85 20.1 16.2" />
      <line x1="12" y1="9.6" x2="12" y2="13.3" />
      <circle cx="12" cy="16.5" r="0.55" fill="currentColor" />
    </svg>
  );
}

/** 7. Manajemen Risiko — Smooth rounded shield with signature open upper-right gap & checkmark */
export function RisikoMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M19.25 11.4C18.85 15.7 15.8 18.95 12 20.5C7.6 18.7 4.5 14.8 4.5 9.6V6.6C4.5 5.7 5.1 4.95 5.98 4.72L11.35 3.35C11.78 3.24 12.22 3.24 12.65 3.35L18.02 4.72C18.9 4.95 19.5 5.7 19.5 6.6V7.7" />
      <path d="M9.3 11.9L11.2 13.8L15.1 9.7" />
    </svg>
  );
}

/** 8. Survei Budaya — Minimalist rounded user silhouette (matching reference top-right) + companion arc */
export function SurveiBudayaMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <circle cx="9.6" cy="7.4" r="3.2" />
      <path d="M3.8 18.3C3.8 14.9 6.3 12.7 9.6 12.7C12.9 12.7 15.4 14.9 15.4 18.3C15.4 19.2 14.65 19.9 13.7 19.9H5.5C4.55 19.9 3.8 19.2 3.8 18.3Z" />
      <path d="M15.8 5.2C17.2 5.65 18.2 6.95 18.2 8.45C18.2 9.95 17.2 11.25 15.8 11.7" />
      <path d="M17.3 13.5C19.35 14.2 20.6 15.85 20.6 18.3C20.6 19.2 19.9 19.9 19 19.9H18" />
    </svg>
  );
}

/** 9. Supervisi Mutu — Minimalist rounded verification box with open right wall & bold rounded check */
export function SupervisiMutuMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M19.5 13.4V17.2C19.5 18.75 18.25 20 16.7 20H6.8C5.25 20 4 18.75 4 17.2V7.3C4 5.75 5.25 4.5 6.8 4.5H14.2" />
      <path d="M8.6 12.1L11.3 14.8L19.4 6.3" />
    </svg>
  );
}

/** 10. Pengaturan — Exact match to reference bottom-right 8-tooth rounded gear with open inner C-ring */
export function PengaturanMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M10.35 3.4C10.52 2.75 11.11 2.3 11.78 2.3H12.22C12.89 2.3 13.48 2.75 13.65 3.4L13.93 4.48C14.37 4.64 14.79 4.82 15.19 5.01L16.16 4.44C16.74 4.1 17.48 4.2 17.95 4.67L18.26 4.98C18.73 5.45 18.83 6.19 18.49 6.77L17.92 7.74C18.11 8.14 18.29 8.56 18.45 9L19.53 9.28C20.18 9.45 20.63 10.04 20.63 10.71V11.15C20.63 11.82 20.18 12.41 19.53 12.58L18.45 12.86C18.29 13.3 18.11 13.72 17.92 14.12L18.49 15.09C18.83 15.67 18.73 16.41 18.26 16.88L17.95 17.19C17.48 17.66 16.74 17.76 16.16 17.42L15.19 16.85C14.79 17.04 14.37 17.22 13.93 17.38L13.65 18.46C13.48 19.11 12.89 19.56 12.22 19.56H11.78C11.11 19.56 10.52 19.11 10.35 18.46L10.07 17.38C9.63 17.22 9.21 17.04 8.81 16.85L7.84 17.42C7.26 17.76 6.52 17.66 6.05 17.19L5.74 16.88C5.27 16.41 5.17 15.67 5.51 15.09L6.08 14.12C5.89 13.72 5.71 13.3 5.55 12.86L4.47 12.58C3.82 12.41 3.37 11.82 3.37 11.15V10.71C3.37 10.04 3.82 9.45 4.47 9.28L5.55 9C5.71 8.56 5.89 8.14 6.08 7.74L5.51 6.77C5.17 6.19 5.27 5.45 5.74 4.98L6.05 4.67C6.52 4.2 7.26 4.1 7.84 4.44L8.81 5.01C9.21 4.82 9.63 4.64 10.07 4.48L10.35 3.4Z" transform="translate(0 1.07)" />
      <path d="M15.05 11.46A3.1 3.1 0 1 0 13.99 14.37" />
    </svg>
  );
}

/** 11. User Profile (Footer) — Exact match to reference top-right user silhouette */
export function UserMinimalIcon({ size = 22, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <circle cx="12" cy="7.2" r="3.5" />
      <path d="M5.3 18.6C5.3 14.85 8.15 12.4 12 12.4C15.85 12.4 18.7 14.85 18.7 18.6C18.7 19.65 17.85 20.4 16.8 20.4H7.2C6.15 20.4 5.3 19.65 5.3 18.6Z" />
    </svg>
  );
}

/** 12. Hospital Fallback Logo Icon */
export function HospitalMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M19 13.5V18.2C19 19.47 17.97 20.5 16.7 20.5H7.3C6.03 20.5 5 19.47 5 18.2V6.3C5 5.03 6.03 4 7.3 4H16.7C17.97 4 19 5.03 19 6.3V9.5" />
      <line x1="12" y1="8.2" x2="12" y2="13.8" />
      <line x1="9.2" y1="11" x2="14.8" y2="11" />
    </svg>
  );
}

/** 13. SignOut / Keluar Icon */
export function SignOutMinimalIcon({ size = 16, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M14.5 7.2V5.8C14.5 4.53 13.47 3.5 12.2 3.5H6.8C5.53 3.5 4.5 4.53 4.5 5.8V18.2C4.5 19.47 5.53 20.5 6.8 20.5H12.2C13.47 20.5 14.5 19.47 14.5 18.2V16.8" />
      <line x1="10" y1="12" x2="20" y2="12" />
      <path d="M16.8 8.8L20 12L16.8 15.2" />
    </svg>
  );
}

/** 14. Collapse / Expand Carets */
export function CaretLeftMinimalIcon({ size = 18, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M14.5 6.5L9 12L14.5 17.5" />
    </svg>
  );
}

export function CaretRightMinimalIcon({ size = 18, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M9.5 6.5L15 12L9.5 17.5" />
    </svg>
  );
}

/** 15. Rapat & Koordinasi — Minimalist rounded calendar/meeting board with open right contour & clock/discussion mark */
export function RapatKoordinasiMinimalIcon({ size = 20, className = "", ...props }: MinimalIconProps) {
  return (
    <svg {...baseSvgProps(size, className)} {...props}>
      <path d="M19.5 13.4V17.2C19.5 18.75 18.25 20 16.7 20H6.8C5.25 20 4 18.75 4 17.2V7.8C4 6.25 5.25 5 6.8 5H16.7C18.25 5 19.5 6.25 19.5 7.8V9.6" />
      <line x1="8" y1="3.3" x2="8" y2="6.3" />
      <line x1="15.5" y1="3.3" x2="15.5" y2="6.3" />
      <line x1="4.2" y1="9.2" x2="19.3" y2="9.2" />
      <line x1="8.2" y1="13.2" x2="15.3" y2="13.2" />
      <line x1="8.2" y1="16.4" x2="12.6" y2="16.4" />
    </svg>
  );
}
