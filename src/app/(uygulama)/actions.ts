"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { signOut } from "@/lib/server/auth-service";

export async function signOutAction(): Promise<void> {
  await signOut();
  // Tarayıcının sakladığı kişisel sayfalar geri tuşuyla görünmesin.
  revalidatePath("/", "layout");
  redirect("/giris?durum=cikis");
}
