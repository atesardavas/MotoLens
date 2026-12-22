import "server-only";

import { notFound } from "next/navigation";

import type { Motorcycle } from "@/lib/motorcycle";
import { getMotorcycle } from "@/lib/server/motorcycle-service";

/**
 * Ayrıntı ve düzenleme sayfası için. Olmayan ve başkasına ait kayıt aynı 404'ü
 * verir. null: kayıt okunamadı (ör. bağlantı).
 */
export async function loadMotorcycle(
  ownerId: string,
  id: string,
): Promise<Motorcycle | null> {
  const { data, error } = await getMotorcycle(ownerId, id);
  if (error === "not_found" || error === "forbidden") notFound();
  return data;
}
