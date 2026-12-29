import "server-only";

import type { User } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { cache } from "react";
import { z } from "zod";

import type { AccountState, AdminOverview, AdminUserRow } from "@/lib/admin";

import { getSession } from "./session";
import { createAdminClient } from "./supabase-admin";

/**
 * Yönetici paneli (K-66). Buradaki okumalar RLS'i atlar ve sahip koşulu taşımaz; bu
 * yüzden her sayfa ve server action önce requireAdmin() çağırır. Yalnızca kimlik, tarih
 * ve sayı okunur: fotoğraf, rapor, not, ilan bağlantısı ve motosiklet adı sorguda yoktur.
 */

const ADMIN_ROLE = "admin";
export const USERS_PER_PAGE = 20;

/** Supabase süresiz kapatma sunmaz; 10 yıl yazılır. "none" hesabı açar. */
const CLOSED_DURATION = "87600h";

const STATUSES = [
  "draft",
  "pending",
  "processing",
  "completed",
  "failed",
] as const;

/** E-posta veya kimlik içermez. */
function logFailure(step: string, code: string | number | undefined) {
  console.error(`[yönetim] ${step}: ${code ?? "?"}`);
}

const isBanned = ({ banned_until }: User) =>
  banned_until !== undefined && Date.parse(banned_until) > Date.now();

/** app_metadata'yı yalnızca sunucu değiştirebilir; kullanıcının yazabildiği user_metadata okunmaz. */
const hasAdminRole = ({ app_metadata }: User) =>
  app_metadata.role === ADMIN_ROLE;

function getState(user: User): AccountState {
  if (isBanned(user)) return "closed";
  return user.email_confirmed_at ? "open" : "unconfirmed";
}

/**
 * Yetki Supabase'ten yeniden okunur; oturum belgesindeki değer eski olabilir. Alınan
 * yetki sonraki istekte geçersizdir. Okunamazsa yetki yok sayılır.
 */
export async function isAdmin(userId: string): Promise<boolean> {
  const { data, error } =
    await createAdminClient().auth.admin.getUserById(userId);
  if (error) {
    logFailure("yetki okunamadı", error.code ?? error.status);
    return false;
  }
  return hasAdminRole(data.user) && !isBanned(data.user);
}

/**
 * Yönetici sayfaları ve server action'ları bununla başlar. Oturumsuz, yetkisiz ve
 * denetlenemeyen istek aynı yanıtı alır: 404. Aynı sayfa çiziminde yetki bir kez okunur.
 */
export const requireAdmin = cache(async (): Promise<{ id: string }> => {
  const session = await getSession();
  if (session.status !== "active" || !(await isAdmin(session.user.id))) {
    notFound();
  }
  return { id: session.user.id };
});

/** null: sayılar okunamadı. */
export async function getOverview(): Promise<AdminOverview | null> {
  const client = createAdminClient();
  const onlyCount = { count: "exact", head: true } as const;
  const [users, motorcycles, ...analyses] = await Promise.all([
    client.from("profiles").select("id", onlyCount),
    client.from("motorcycles").select("id", onlyCount),
    ...STATUSES.map((status) =>
      client.from("analyses").select("id", onlyCount).eq("status", status),
    ),
  ]);
  const failed = [users, motorcycles, ...analyses].find(
    ({ count }) => count === null,
  );
  if (failed) {
    logFailure("sayılar okunamadı", failed.error?.code || failed.status);
    return null;
  }
  const analysesByStatus = STATUSES.map((status, index) => ({
    status,
    count: analyses[index].count ?? 0,
  }));
  return {
    users: users.count ?? 0,
    motorcycles: motorcycles.count ?? 0,
    analyses: analysesByStatus.reduce((total, { count }) => total + count, 0),
    analysesByStatus,
  };
}

/** En yeni hesap en üstte. İki istek yapılır; sayı kullanıcı sayısıyla artmaz. */
export async function listUsers(
  page: number,
): Promise<{ items: AdminUserRow[]; hasNext: boolean } | null> {
  const client = createAdminClient();
  const { data, error } = await client.auth.admin.listUsers({
    page,
    perPage: USERS_PER_PAGE,
  });
  if (error) {
    logFailure("kullanıcılar okunamadı", error.code ?? error.status);
    return null;
  }
  const counts = await client
    .from("profiles")
    .select("id, motorcycles(count), analyses(count)")
    .in(
      "id",
      data.users.map(({ id }) => id),
    );
  if (counts.error) {
    logFailure("kullanıcı sayıları okunamadı", counts.error.code);
    return null;
  }
  const countsById = new Map(counts.data.map((row) => [row.id, row]));
  return {
    items: data.users.map((user) => {
      const row = countsById.get(user.id);
      return {
        id: user.id,
        email: user.email ?? "",
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at ?? null,
        motorcycleCount: row?.motorcycles[0]?.count ?? 0,
        analysisCount: row?.analyses[0]?.count ?? 0,
        state: getState(user),
        isAdmin: hasAdminRole(user),
      };
    }),
    hasNext: page * USERS_PER_PAGE < data.total,
  };
}

export type AccountChangeError = "not_found" | "is_admin" | "failed";

/**
 * Hesabı kapatır veya açar; hiçbir veriyi silmez. `targetId` tarayıcıdan gelir ve
 * değiştirilebilir. Yöneticilerin hesabı (kendisi dahil) buradan değiştirilemez.
 */
export async function setAccountClosed(
  targetId: string,
  closed: boolean,
): Promise<{ error: AccountChangeError | null }> {
  if (!z.uuid().safeParse(targetId).success) return { error: "not_found" };
  const { admin } = createAdminClient().auth;
  const target = await admin.getUserById(targetId);
  if (target.error) {
    if (target.error.code === "user_not_found") return { error: "not_found" };
    logFailure("hesap okunamadı", target.error.code ?? target.error.status);
    return { error: "failed" };
  }
  if (hasAdminRole(target.data.user)) return { error: "is_admin" };

  const { error } = await admin.updateUserById(targetId, {
    ban_duration: closed ? CLOSED_DURATION : "none",
  });
  if (error) {
    logFailure("hesap değiştirilemedi", error.code ?? error.status);
    return { error: "failed" };
  }
  return { error: null };
}
