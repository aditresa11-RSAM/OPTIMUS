import { create } from "zustand";
import {
  type AppUserRole,
  getRolePermissions,
  normalizeAppRole,
} from "@/lib/rolePermissions";

export type UserRole = AppUserRole;

export interface RoleInfo {
  id: AppUserRole;
  title: string;
  badge: string;
  color: string;
  description: string;
}

export const ROLES: Record<AppUserRole, RoleInfo> = {
  TIM_MUTU: {
    id: "TIM_MUTU",
    title: "Tim Mutu",
    badge: "Tim Mutu RS",
    color: "bg-emerald-600 text-white",
    description:
      "Akses penuh ke seluruh modul mutu, pengelolaan daftar unit/ruangan, dan menu Pengaturan sistem.",
  },
  PIC_DATA_MUTU: {
    id: "PIC_DATA_MUTU",
    title: "PIC Data Mutu",
    badge: "PIC Data Mutu",
    color: "bg-sky-600 text-white",
    description:
      "Akses langsung untuk penginputan indikator mutu unit dan pemantauan capaian. Menu Pengaturan dan kelola ruangan dibatasi khusus Tim Mutu.",
  },
};

interface RoleState {
  currentRole: AppUserRole | null;
  isAuthenticated: boolean;
  sessionToken: string | null;
  userName: string;
  hydrated: boolean;
  hydrateRole: () => void;
  loginAsTimMutu: (token: string) => void;
  loginAsPicDataMutu: (token?: string | null) => void;
  setRole: (role: AppUserRole) => void;
  setUserName: (name: string) => void;
  logout: () => void;
}

export const useRoleStore = create<RoleState>((set) => ({
  currentRole: null,
  isAuthenticated: false,
  sessionToken: null,
  userName: "Belum Masuk",
  hydrated: false,

  hydrateRole: () => {
    // Keep tokens and authenticated state strictly in JS/React memory (never trust localStorage for auth)
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("optimus_user_role");
      } catch {
        // Ignore storage errors
      }
    }
    set({ hydrated: true });
  },

  loginAsTimMutu: (token: string) => {
    const perms = getRolePermissions("TIM_MUTU");
    set({
      currentRole: "TIM_MUTU",
      isAuthenticated: true,
      sessionToken: token,
      userName: perms.displayName,
      hydrated: true,
    });
  },

  loginAsPicDataMutu: (token?: string | null) => {
    const perms = getRolePermissions("PIC_DATA_MUTU");
    set({
      currentRole: "PIC_DATA_MUTU",
      isAuthenticated: true,
      sessionToken: token || null,
      userName: perms.displayName,
      hydrated: true,
    });
  },

  setRole: (role: AppUserRole) => {
    const normalized = normalizeAppRole(role);
    if (!normalized) return;
    const perms = getRolePermissions(normalized);
    set({
      currentRole: normalized,
      isAuthenticated: true,
      userName: perms.displayName,
      hydrated: true,
    });
  },

  setUserName: (name: string) => {
    set({ userName: name });
  },

  logout: () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("welcome_seen");
        localStorage.removeItem("optimus_user_role");
      } catch {
        // Ignore storage errors
      }
    }
    set({
      currentRole: null,
      isAuthenticated: false,
      sessionToken: null,
      userName: "Belum Masuk",
      hydrated: true,
    });
  },
}));
