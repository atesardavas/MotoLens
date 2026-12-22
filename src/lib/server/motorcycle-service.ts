import "server-only";

import { getDbErrorKind, type DbErrorKind } from "@/lib/db-errors";
import type { Motorcycle, MotorcycleSummary } from "@/lib/motorcycle";
import {
  motorcycleIdSchema,
  type MotorcycleInput,
} from "@/lib/motorcycle-schema";
import { createUserClient } from "@/lib/supabase/server";

type Result<T> = { data: T; error: null } | { data: null; error: DbErrorKind };

export const MOTORCYCLE_PAGE_SIZE = 20;

const SUMMARY_COLUMNS =
  "id, vehicleType:vehicle_type, make, model, modelYear:model_year, mileageKm:mileage_km, askingPrice:asking_price, currency";
const DETAIL_COLUMNS =
  `${SUMMARY_COLUMNS}, engineType:engine_type, listingUrl:listing_url, notes` as const;

const NOT_FOUND = { data: null, error: "not_found" } as const;

function toRow(input: MotorcycleInput) {
  return {
    vehicle_type: input.vehicleType,
    make: input.make,
    model: input.model,
    model_year: input.modelYear,
    mileage_km: input.mileageKm,
    engine_type: input.engineType,
    asking_price: input.askingPrice,
    currency: input.currency,
    listing_url: input.listingUrl,
    notes: input.notes,
  };
}

/**
 * Bütün işlemler kullanıcının oturumuyla ve RLS altında yapılır. ownerId oturumdan
 * gelir (requireUser) ve her sorguda ayrıca yazılır (derinlemesine savunma).
 */
export async function listMotorcycles(
  ownerId: string,
  page = 1,
): Promise<Result<{ items: MotorcycleSummary[]; hasNext: boolean }>> {
  const client = await createUserClient();
  const from = (page - 1) * MOTORCYCLE_PAGE_SIZE;
  const { data, error } = await client
    .from("motorcycles")
    .select(SUMMARY_COLUMNS)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false })
    .order("id")
    // Bir fazla satır istenir: sonraki sayfa var mı? Ayrı sayım sorgusu gerekmez.
    .range(from, from + MOTORCYCLE_PAGE_SIZE);
  if (error) return { data: null, error: getDbErrorKind(error.code) };
  return {
    data: {
      items: data.slice(0, MOTORCYCLE_PAGE_SIZE),
      hasNext: data.length > MOTORCYCLE_PAGE_SIZE,
    },
    error: null,
  };
}

export async function getMotorcycle(
  ownerId: string,
  id: string,
): Promise<Result<Motorcycle>> {
  if (!motorcycleIdSchema.safeParse(id).success) return NOT_FOUND;
  const client = await createUserClient();
  const { data, error } = await client
    .from("motorcycles")
    .select(DETAIL_COLUMNS)
    .eq("id", id)
    .eq("owner_id", ownerId)
    .single();
  if (error) return { data: null, error: getDbErrorKind(error.code) };
  return { data, error: null };
}

export async function createMotorcycle(
  ownerId: string,
  input: MotorcycleInput,
): Promise<Result<{ id: string }>> {
  const client = await createUserClient();
  const { data, error } = await client
    .from("motorcycles")
    .insert({ ...toRow(input), owner_id: ownerId })
    .select("id")
    .single();
  if (error) return { data: null, error: getDbErrorKind(error.code) };
  return { data, error: null };
}

export async function updateMotorcycle(
  ownerId: string,
  id: string,
  input: MotorcycleInput,
): Promise<Result<{ id: string }>> {
  if (!motorcycleIdSchema.safeParse(id).success) return NOT_FOUND;
  const client = await createUserClient();
  const { data, error } = await client
    .from("motorcycles")
    .update(toRow(input))
    .eq("id", id)
    .eq("owner_id", ownerId)
    .select("id")
    .single();
  if (error) return { data: null, error: getDbErrorKind(error.code) };
  return { data, error: null };
}

/** Analizi olan kayıt silinmez: veritabanı reddeder, sonuç "in_use" olur (K-13). */
export async function deleteMotorcycle(
  ownerId: string,
  id: string,
): Promise<Result<{ id: string }>> {
  if (!motorcycleIdSchema.safeParse(id).success) return NOT_FOUND;
  const client = await createUserClient();
  const { data, error } = await client
    .from("motorcycles")
    .delete()
    .eq("id", id)
    .eq("owner_id", ownerId)
    .select("id")
    .single();
  if (error) return { data: null, error: getDbErrorKind(error.code) };
  return { data, error: null };
}
