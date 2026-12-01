export type AppUserRole = "TIM_MUTU" | "PIC_DATA_MUTU";

export interface RolePermissions {
  role: AppUserRole | null;
  displayName: string;
  roleTitle: string;
  shortSubtitle: string;
  canAccessSettings: boolean;
  canManageRooms: boolean;
  canManageProfiles: boolean;
}

export const SETTINGS_DENIED_MESSAGE =
  "Hanya Tim Mutu yang bisa mengakses menu Pengaturan.";

export const PUBLIC_ROUTES = new Set<string>(["/", "/login", "/welcome"]);

export function isPublicRoute(pathname?: string | null): boolean {
  if (!pathname) return true;
  return PUBLIC_ROUTES.has(pathname);
}

export function normalizeAppRole(raw?: string | null): AppUserRole | null {
  if (raw === "TIM_MUTU" || raw === "ADMIN_MUTU") return "TIM_MUTU";
  if (raw === "PIC_DATA_MUTU" || raw === "PETUGAS_UNIT") return "PIC_DATA_MUTU";
  return null;
}

export function getRolePermissions(role: AppUserRole | null | undefined): RolePermissions {
  if (role === "TIM_MUTU") {
    return {
      role: "TIM_MUTU",
      displayName: "Tim Mutu RS",
      roleTitle: "Tim Mutu",
      shortSubtitle: "Akses Penuh Administrator",
      canAccessSettings: true,
      canManageRooms: true,
      canManageProfiles: true,
    };
  }

  if (role === "PIC_DATA_MUTU") {
    return {
      role: "PIC_DATA_MUTU",
      displayName: "PIC Data Mutu",
      roleTitle: "PIC Data Mutu",
      shortSubtitle: "Penginputan Data Unit",
      canAccessSettings: false,
      canManageRooms: false,
      canManageProfiles: false,
    };
  }

  return {
    role: null,
    displayName: "Belum Masuk",
    roleTitle: "Tamu",
    shortSubtitle: "Silakan pilih peran akses",
    canAccessSettings: false,
    canManageRooms: false,
    canManageProfiles: false,
  };
}
