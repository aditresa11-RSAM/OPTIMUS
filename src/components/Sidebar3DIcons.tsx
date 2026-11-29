import React from "react";

export interface Sidebar3DIconProps {
  className?: string;
  isActive?: boolean;
}

/**
 * 01. Home — 3D Clay House (Dashboard)
 * Modeled after "01. Home" from the 50 Essential 3D Icons Pack:
 * Plump white clay walls, warm orange-red 3D pitched roof with chimney, and brown rounded door.
 */
export function Dashboard3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="homeWall3d" x1="16" y1="24" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F1EFEA" />
          <stop offset="100%" stopColor="#D6D1C7" />
        </linearGradient>
        <linearGradient id="homeWallBase3d" x1="16" y1="48" x2="48" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BFB8AC" />
          <stop offset="100%" stopColor="#9E9689" />
        </linearGradient>
        <linearGradient id="homeRoof3d" x1="10" y1="8" x2="54" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF8A5B" />
          <stop offset="50%" stopColor="#F95D2B" />
          <stop offset="100%" stopColor="#C83A12" />
        </linearGradient>
        <linearGradient id="homeDoor3d" x1="26" y1="36" x2="38" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A1623B" />
          <stop offset="100%" stopColor="#65371C" />
        </linearGradient>
      </defs>

      {/* Chimney (Right side behind roof) */}
      <rect x="42" y="12" width="8" height="15" rx="3" fill="#B8320E" />
      <rect x="42" y="11" width="8" height="13" rx="3" fill="url(#homeRoof3d)" />

      {/* House Wall 3D Extrusion Base */}
      <path
        d="M14 29C14 26.7909 15.7909 25 18 25H46C48.2091 25 50 26.7909 50 29V51C50 54.3137 47.3137 57 44 57H20C16.6863 57 14 54.3137 14 51V29Z"
        fill="url(#homeWallBase3d)"
      />
      {/* House Wall Main Clay Body */}
      <path
        d="M14 27L32 13L50 27V48.5C50 51.8137 47.3137 54.5 44 54.5H20C16.6863 54.5 14 51.8137 14 48.5V27Z"
        fill="url(#homeWall3d)"
      />
      {/* Soft shadow under roof eaves */}
      <path
        d="M14 28.5L32 15.5L50 28.5V31.5L32 18.5L14 31.5V28.5Z"
        fill="#C8C2B8"
        opacity="0.65"
      />

      {/* Rounded 3D Brown Door */}
      <rect x="26.5" y="36.5" width="11" height="18" rx="4" fill="#4A2511" />
      <rect x="26.5" y="35" width="11" height="18" rx="4" fill="url(#homeDoor3d)" />
      <circle cx="34.8" cy="44.5" r="1.2" fill="#FBBF24" />

      {/* Pitched 3D Roof Extrusion Shadow */}
      <path
        d="M8.5 29.8L28.6 11.4C30.53 9.64 33.47 9.64 35.4 11.4L55.5 29.8C57.1 31.26 56.3 33.95 54.15 34.35C53.2 34.53 52.2 34.23 51.48 33.57L33.35 17.1C32.58 16.4 31.42 16.4 30.65 17.1L12.52 33.57C11.8 34.23 10.8 34.53 9.85 34.35C7.7 33.95 6.9 31.26 8.5 29.8Z"
        fill="#9A280A"
      />
      {/* Pitched 3D Roof Main Body */}
      <path
        d="M8.5 27.6L28.6 9.2C30.53 7.44 33.47 7.44 35.4 9.2L55.5 27.6C57.1 29.06 56.3 31.75 54.15 32.15C53.2 32.33 52.2 32.03 51.48 31.37L33.35 14.9C32.58 14.2 31.42 14.2 30.65 14.9L12.52 31.37C11.8 32.03 10.8 32.33 9.85 32.15C7.7 31.75 6.9 29.06 8.5 27.6Z"
        fill="url(#homeRoof3d)"
      />
      {/* Roof Specular Top Highlight */}
      <path
        d="M11 26.5L29.6 9.7C31 8.45 33 8.45 34.4 9.7L53 26.5"
        stroke="#FFD2B8"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

/**
 * 11. Note — 3D Clay Yellow Notepad with Rings (Profil Indikator)
 * Modeled after "11. Note" from the 50 Essential 3D Icons Pack.
 */
export function ProfilIndikator3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="noteBody3d" x1="14" y1="12" x2="50" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="55%" stopColor="#F5B727" />
          <stop offset="100%" stopColor="#D98A0C" />
        </linearGradient>
        <linearGradient id="noteRing3d" x1="22" y1="8" x2="22" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
      </defs>

      {/* 3D Bottom Bevel Extrusion */}
      <rect x="13" y="15" width="38" height="43" rx="8" fill="#A35E05" />
      {/* Main Golden Clay Pad */}
      <rect x="13" y="12" width="38" height="42" rx="8" fill="url(#noteBody3d)" />
      {/* Top Rim Specular Highlight */}
      <path
        d="M17 14.5H47"
        stroke="#FFF3B0"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* Top Binder Rings + Holes */}
      <circle cx="23" cy="17.5" r="3" fill="#B46909" />
      <rect x="20.5" y="7.5" width="5" height="11" rx="2.5" fill="url(#noteRing3d)" />
      <circle cx="41" cy="17.5" r="3" fill="#B46909" />
      <rect x="38.5" y="7.5" width="5" height="11" rx="2.5" fill="url(#noteRing3d)" />

      {/* Embossed 3D Note Lines */}
      <rect x="20" y="26.5" width="24" height="3.2" rx="1.6" fill="#C47808" />
      <rect x="20" y="25.5" width="24" height="2.8" rx="1.4" fill="#FFF0AD" opacity="0.85" />

      <rect x="20" y="34.5" width="24" height="3.2" rx="1.6" fill="#C47808" />
      <rect x="20" y="33.5" width="24" height="2.8" rx="1.4" fill="#FFF0AD" opacity="0.85" />

      <rect x="20" y="42.5" width="16" height="3.2" rx="1.6" fill="#C47808" />
      <rect x="20" y="41.5" width="16" height="2.8" rx="1.4" fill="#FFF0AD" opacity="0.85" />
    </svg>
  );
}

/**
 * 18. Edit — 3D Clay Pencil (Input Data)
 * Modeled after "18. Edit" from the 50 Essential 3D Icons Pack:
 * Plump diagonal yellow pencil with coral-red eraser, silver ferrule, wood cone & dark lead tip.
 */
export function InputData3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pencilBody3d" x1="18" y1="18" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE169" />
          <stop offset="50%" stopColor="#F5B82E" />
          <stop offset="100%" stopColor="#C87D0A" />
        </linearGradient>
        <linearGradient id="pencilEraser3d" x1="40" y1="8" x2="54" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF8577" />
          <stop offset="55%" stopColor="#EA4C3B" />
          <stop offset="100%" stopColor="#AD2315" />
        </linearGradient>
        <linearGradient id="pencilFerrule3d" x1="35" y1="14" x2="49" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="55%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id="pencilWood3d" x1="10" y1="38" x2="26" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE6C4" />
          <stop offset="60%" stopColor="#E6B37A" />
          <stop offset="100%" stopColor="#B57B42" />
        </linearGradient>
      </defs>

      <g transform="rotate(45 32 32)">
        {/* 3D Pencil Drop Extrusion */}
        <rect x="24.5" y="9" width="17" height="37" rx="5" fill="#8C5205" />

        {/* Coral Pink 3D Eraser Top */}
        <path
          d="M24 12C24 8.13401 27.134 5 31 5H33C36.866 5 40 8.13401 40 12V17H24V12Z"
          fill="url(#pencilEraser3d)"
        />

        {/* Silver Metal Ferrule Band */}
        <rect x="23.5" y="15.5" width="17" height="6.5" rx="1.5" fill="url(#pencilFerrule3d)" />

        {/* Yellow 3D Pencil Barrel */}
        <rect x="24" y="21.5" width="16" height="23" fill="url(#pencilBody3d)" />
        {/* Barrel Left Highlight Facet */}
        <rect x="25.5" y="21.5" width="4" height="23" fill="#FFF0A8" opacity="0.55" />
        {/* Barrel Right Shadow Facet */}
        <rect x="35.5" y="21.5" width="4.5" height="23" fill="#B86E05" opacity="0.45" />

        {/* Wood Cone Tip */}
        <path
          d="M24 44.5H40L34.3 56.5C33.4 58.4 30.6 58.4 29.7 56.5L24 44.5Z"
          fill="url(#pencilWood3d)"
        />

        {/* Dark Graphite Point */}
        <path
          d="M29.1 52.5H34.9L33.6 56.8C32.9 58.5 31.1 58.5 30.4 56.8L29.1 52.5Z"
          fill="#273449"
        />
      </g>
    </svg>
  );
}

/**
 * Grafik Capaian — 3D Clay Multi-Color Analytics Bars
 * Crafted in the exact plump 3D clay style of the 50 Essential 3D Icons Pack.
 */
export function GrafikCapaian3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="chartBar1" x1="10" y1="32" x2="22" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="chartBar2" x1="26" y1="20" x2="38" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7CC4FA" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="chartBar3" x1="42" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF8A75" />
          <stop offset="55%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
      </defs>

      {/* Bar 1 (Left - Golden Yellow 3D Clay) */}
      <rect x="10" y="35" width="12" height="21" rx="4.5" fill="#92400E" />
      <rect x="10" y="32" width="12" height="21" rx="4.5" fill="url(#chartBar1)" />
      <path d="M13 34.5V48" stroke="#FEF08A" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />

      {/* Bar 2 (Center - Royal Blue 3D Clay) */}
      <rect x="26" y="24" width="12" height="32" rx="4.5" fill="#1E3A8A" />
      <rect x="26" y="21" width="12" height="32" rx="4.5" fill="url(#chartBar2)" />
      <path d="M29 23.5V48" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />

      {/* Bar 3 (Right - Coral Red 3D Clay) */}
      <rect x="42" y="13" width="12" height="43" rx="4.5" fill="#7F1D1D" />
      <rect x="42" y="10" width="12" height="43" rx="4.5" fill="url(#chartBar3)" />
      <path d="M45 12.5V48" stroke="#FECACA" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

/**
 * 10. File — 3D Clay Blue Document with Folded Corner (Laporan Mutu)
 * Modeled after "10. File" from the 50 Essential 3D Icons Pack.
 */
export function LaporanMutu3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fileBody3d" x1="14" y1="8" x2="50" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EB5FF" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="fileFold3d" x1="36" y1="8" x2="50" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BFDBFE" />
          <stop offset="100%" stopColor="#60A5FA" />
        </linearGradient>
      </defs>

      {/* 3D Bottom Extrusion */}
      <path
        d="M14 17C14 13.134 17.134 10 21 10H37.5L50 22.5V50C50 53.866 46.866 57 43 57H21C17.134 57 14 53.866 14 50V17Z"
        fill="#1E3A8A"
      />

      {/* Main Blue 3D Clay Document */}
      <path
        d="M14 14C14 10.134 17.134 7 21 7H37.5L50 19.5V47C50 50.866 46.866 54 43 54H21C17.134 54 14 50.866 14 47V14Z"
        fill="url(#fileBody3d)"
      />

      {/* Folded Corner Drop Shadow */}
      <path d="M37.5 9V17.5C37.5 20.2614 39.7386 22.5 42.5 22.5H50L37.5 9Z" fill="#1E40AF" opacity="0.55" />

      {/* Folded Top-Right Flap */}
      <path
        d="M37.5 7V14.5C37.5 17.2614 39.7386 19.5 42.5 19.5H50L37.5 7Z"
        fill="url(#fileFold3d)"
      />

      {/* Embossed 3D Text Lines */}
      <rect x="21" y="27.5" width="22" height="3.2" rx="1.6" fill="#1E40AF" />
      <rect x="21" y="26.5" width="22" height="2.8" rx="1.4" fill="#BAE6FD" opacity="0.9" />

      <rect x="21" y="35.5" width="22" height="3.2" rx="1.6" fill="#1E40AF" />
      <rect x="21" y="34.5" width="22" height="2.8" rx="1.4" fill="#BAE6FD" opacity="0.9" />

      <rect x="21" y="43.5" width="14" height="3.2" rx="1.6" fill="#1E40AF" />
      <rect x="21" y="42.5" width="14" height="2.8" rx="1.4" fill="#BAE6FD" opacity="0.9" />
    </svg>
  );
}

/**
 * 55/56. Notification Bell / Alert — 3D Clay Warning Triangle & Badge (Insiden Pasien / IKP)
 * Modeled after the 3D Coral-Red / Golden clay icons in the 50 Essential 3D Icons Pack.
 */
export function IkpWarning3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="warnOuter3d" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF8577" />
          <stop offset="55%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <linearGradient id="warnInner3d" x1="20" y1="18" x2="44" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
      </defs>

      {/* 3D Bottom Bevel Extrusion */}
      <path
        d="M26.1 13.8C28.7 9.2 35.3 9.2 37.9 13.8L54.7 43.4C57.3 48 54 53.7 48.8 53.7H15.2C10 53.7 6.7 48 9.3 43.4L26.1 13.8Z"
        fill="#7F1D1D"
      />
      {/* Main Coral-Red 3D Clay Triangle */}
      <path
        d="M26.1 10.8C28.7 6.2 35.3 6.2 37.9 10.8L54.7 40.4C57.3 45 54 50.7 48.8 50.7H15.2C10 50.7 6.7 45 9.3 40.4L26.1 10.8Z"
        fill="url(#warnOuter3d)"
      />
      {/* Inner Recessed Triangle Face */}
      <path
        d="M28.2 16.5C29.9 13.5 34.1 13.5 35.8 16.5L48.7 39.2C50.4 42.2 48.2 45.8 44.9 45.8H19.1C15.8 45.8 13.6 42.2 15.3 39.2L28.2 16.5Z"
        fill="url(#warnInner3d)"
      />

      {/* Plump 3D White Exclamation Mark */}
      <rect x="29" y="22.5" width="6" height="13.5" rx="3" fill="#7F1D1D" />
      <rect x="29" y="21" width="6" height="13.5" rx="3" fill="#FFFFFF" />
      <circle cx="32" cy="41.5" r="3.2" fill="#7F1D1D" />
      <circle cx="32" cy="40" r="3.2" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * 22. Shield — 3D Clay Blue Shield with Checkmark (Manajemen Risiko)
 * Modeled directly after "22. Shield" from the 50 Essential 3D Icons Pack.
 */
export function ManajemenRisiko3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="shieldOuter3d" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7CC4FA" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="shieldInner3d" x1="18" y1="14" x2="46" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>

      {/* 3D Extruded Bottom Shadow Layer */}
      <path
        d="M32 9L13 16.5V31.5C13 44.2 21.1 54.4 32 58C42.9 54.4 51 44.2 51 31.5V16.5L32 9Z"
        fill="#172554"
      />
      {/* Main Plump Blue 3D Shield Rim */}
      <path
        d="M32 6L13 13.5V28.5C13 41.2 21.1 51.4 32 55C42.9 51.4 51 41.2 51 28.5V13.5L32 6Z"
        fill="url(#shieldOuter3d)"
      />
      {/* Inner Recessed Shield Face */}
      <path
        d="M32 11.2L17.8 16.8V28.2C17.8 38.2 23.9 46.4 32 49.4C40.1 46.4 46.2 38.2 46.2 28.2V16.8L32 11.2Z"
        fill="url(#shieldInner3d)"
      />

      {/* 3D White Checkmark Shadow */}
      <path
        d="M24.5 31L29.8 36.3L40 26.1"
        stroke="#172554"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.5"
      />
      {/* 3D Pillowy White Checkmark */}
      <path
        d="M24.5 29.2L29.8 34.5L40 24.3"
        stroke="#FFFFFF"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 27/28. Chat & User — 3D Clay Speech Bubbles (Survei Budaya)
 * Modeled after "27. Chat" (Green) & "28. Message" (Blue) from the 50 Essential 3D Icons Pack.
 */
export function SurveiBudaya3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="chatBlue3d" x1="8" y1="10" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7CC4FA" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="chatYellow3d" x1="24" y1="22" x2="56" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="55%" stopColor="#F5B727" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Back Blue 3D Speech Bubble ("28. Message") */}
      <path
        d="M25 11C15.0589 11 7 17.7157 7 26C7 29.7 8.6 33.1 11.3 35.7L9.2 41.8C8.9 42.6 9.7 43.3 10.5 42.9L17.4 39.6C19.8 40.5 22.3 41 25 41C34.9411 41 43 34.2843 43 26C43 17.7157 34.9411 11 25 11Z"
        fill="#1E3A8A"
      />
      <path
        d="M25 8.5C15.0589 8.5 7 15.2157 7 23.5C7 27.2 8.6 30.6 11.3 33.2L9.2 39.3C8.9 40.1 9.7 40.8 10.5 40.4L17.4 37.1C19.8 38 22.3 38.5 25 38.5C34.9411 38.5 43 31.7843 43 23.5C43 15.2157 34.9411 8.5 25 8.5Z"
        fill="url(#chatBlue3d)"
      />
      <circle cx="18.5" cy="23.5" r="2.3" fill="#FFFFFF" />
      <circle cx="25" cy="23.5" r="2.3" fill="#FFFFFF" />
      <circle cx="31.5" cy="23.5" r="2.3" fill="#FFFFFF" />

      {/* Front Golden-Amber 3D Speech Bubble ("27. Chat") */}
      <path
        d="M40 24.5C30.8873 24.5 23.5 30.5442 23.5 38C23.5 45.4558 30.8873 51.5 40 51.5C42.5 51.5 44.8 51.1 47 50.2L53.2 53.2C54 53.6 54.8 52.8 54.5 52L52.6 46.5C55.1 44.2 56.5 41.2 56.5 38C56.5 30.5442 49.1127 24.5 40 24.5Z"
        fill="#92400E"
      />
      <path
        d="M40 22C30.8873 22 23.5 28.0442 23.5 35.5C23.5 42.9558 30.8873 49 40 49C42.5 49 44.8 48.6 47 47.7L53.2 50.7C54 51.1 54.8 50.3 54.5 49.5L52.6 44C55.1 41.7 56.5 38.7 56.5 35.5C56.5 28.0442 49.1127 22 40 22Z"
        fill="url(#chatYellow3d)"
      />
      <circle cx="34" cy="35.5" r="2.2" fill="#FFFFFF" />
      <circle cx="40" cy="35.5" r="2.2" fill="#FFFFFF" />
      <circle cx="46" cy="35.5" r="2.2" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * 02. Search — 3D Clay Magnifying Glass with Checkmark (Supervisi Mutu)
 * Modeled directly after "02. Search" from the 50 Essential 3D Icons Pack.
 */
export function SupervisiMutu3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lensRim3d" x1="10" y1="10" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="55%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="lensGlass3d" x1="14" y1="14" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="60%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>

      {/* Diagonal Handle 3D Shadow */}
      <path
        d="M39 41L52.5 54.5"
        stroke="#0F172A"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      {/* Diagonal Handle Main 3D Clay */}
      <path
        d="M39 39L52.5 52.5"
        stroke="url(#lensRim3d)"
        strokeWidth="9.5"
        strokeLinecap="round"
      />

      {/* Outer Ring 3D Shadow */}
      <circle cx="27" cy="29" r="18" fill="#0F172A" />
      {/* Outer Ring Main 3D Body */}
      <circle cx="27" cy="26.5" r="18" fill="url(#lensRim3d)" />
      {/* Glossy Sky-Blue 3D Glass Lens */}
      <circle cx="27" cy="26.5" r="12.5" fill="url(#lensGlass3d)" />

      {/* Glass Specular Crescent Reflection */}
      <path
        d="M19.5 21C21.2 18.2 24.4 16.8 27.8 17"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

/**
 * 04. Settings — 3D Clay Silver-Slate Gear (Pengaturan)
 * Modeled directly after "04. Settings" from the 50 Essential 3D Icons Pack.
 */
export function Pengaturan3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gearBody3d" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="50%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="gearRim3d" x1="20" y1="18" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>

      {/* 3D Gear Extrusion Base (offset +2.5px Y) */}
      <g transform="translate(0, 2.8)" fill="#1E293B">
        <rect x="26.5" y="6" width="11" height="52" rx="4.5" />
        <rect x="6" y="26.5" width="52" height="11" rx="4.5" />
        <rect x="26.5" y="6" width="11" height="52" rx="4.5" transform="rotate(45 32 32)" />
        <rect x="26.5" y="6" width="11" height="52" rx="4.5" transform="rotate(-45 32 32)" />
        <circle cx="32" cy="32" r="20" />
      </g>

      {/* Main 3D Clay Gear Teeth & Body */}
      <g fill="url(#gearBody3d)">
        <rect x="26.5" y="6" width="11" height="52" rx="4.5" />
        <rect x="6" y="26.5" width="52" height="11" rx="4.5" />
        <rect x="26.5" y="6" width="11" height="52" rx="4.5" transform="rotate(45 32 32)" />
        <rect x="26.5" y="6" width="11" height="52" rx="4.5" transform="rotate(-45 32 32)" />
        <circle cx="32" cy="32" r="20" />
      </g>

      {/* Inner Bevel Ring */}
      <circle cx="32" cy="32" r="11.5" fill="url(#gearRim3d)" />
      {/* Center Hole */}
      <circle cx="32" cy="32.5" r="7" fill="#0F172A" opacity="0.65" />
      {/* Top Highlight Arc */}
      <path
        d="M21 21C24 18 28 16.5 32 16.5"
        stroke="#F8FAFC"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

/**
 * 03. User — 3D Clay Blue User Bust (Sidebar Footer Profile)
 * Modeled directly after "03. User" from the 50 Essential 3D Icons Pack.
 */
export function User3DIcon({ className = "w-7 h-7" }: Sidebar3DIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} drop-shadow-[0_4px_6px_rgba(0,25,15,0.38)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="userBlue3d" x1="16" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7CC4FA" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      {/* Shoulders 3D Extrusion */}
      <path
        d="M12 50C12 41.1634 20.9543 34 32 34C43.0457 34 52 41.1634 52 50V52C52 55.3137 49.3137 58 46 58H18C14.6863 58 12 55.3137 12 52V50Z"
        fill="#1E3A8A"
      />
      {/* Shoulders Main 3D Clay Body */}
      <path
        d="M12 47.5C12 38.6634 20.9543 31.5 32 31.5C43.0457 31.5 52 38.6634 52 47.5V49.5C52 52.8137 49.3137 55.5 46 55.5H18C14.6863 55.5 12 52.8137 12 49.5V47.5Z"
        fill="url(#userBlue3d)"
      />

      {/* Head 3D Shadow */}
      <circle cx="32" cy="21" r="11.5" fill="#1E3A8A" />
      {/* Head Main 3D Sphere */}
      <circle cx="32" cy="18.5" r="11.5" fill="url(#userBlue3d)" />
      {/* Specular Highlight */}
      <ellipse cx="28" cy="14" rx="3.5" ry="2" transform="rotate(-25 28 14)" fill="#BAE6FD" opacity="0.75" />
    </svg>
  );
}
