/** Yönetici panelinin adresleri ve ortak tipleri (K-66). */
import type { AnalysisStatus } from "@/lib/analysis";

/**
 * PROTECTED_PATHS listesine bilerek eklenmez: oturumsuz ziyaretçi girişe yönlenseydi
 * panelin varlığı belli olurdu. Yetkisi olmayan herkes 404 görür.
 */
export const ADMIN_PATH = "/yonetim";
export const ADMIN_USERS_PATH = `${ADMIN_PATH}/kullanicilar`;

export type AccountState = "open" | "closed" | "unconfirmed";

/** Yöneticinin bir kullanıcı hakkında gördüğü her şey budur; kayıt içeriği yoktur. */
export type AdminUserRow = {
  id: string;
  email: string;
  createdAt: string;
  lastSignInAt: string | null;
  motorcycleCount: number;
  analysisCount: number;
  state: AccountState;
  isAdmin: boolean;
};

export type AdminOverview = {
  users: number;
  motorcycles: number;
  analyses: number;
  analysesByStatus: { status: AnalysisStatus | "draft"; count: number }[];
};
