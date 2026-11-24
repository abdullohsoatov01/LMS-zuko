"use server";

import { revalidatePath } from "next/cache";
import { requireUser, startSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { AVATARS } from "@/lib/avatars";
import { encryptPassword, hashPassword, verifyPassword } from "@/lib/session";

export async function setAvatar(avatar: string) {
  const user = await requireUser();
  if (!AVATARS.includes(avatar)) return;
  await db().from("users").update({ avatar }).eq("id", user.id);
  revalidatePath("/", "layout");
}

export type PasswordState = { error?: string; ok?: boolean } | undefined;

/**
 * The student replaces the common 1234 with their own password. The teacher still sees it on the
 * student card (stored encrypted), and the session is renewed so the student stays logged in.
 */
export async function changePassword(_: PasswordState, form: FormData): Promise<PasswordState> {
  const user = await requireUser();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const repeat = String(form.get("repeat") ?? "");

  if (next.length < 4 || next.length > 64) return { error: "Yangi parol 4 dan 64 belgigacha bo'lsin." };
  if (next !== repeat) return { error: "Yangi parollar bir xil emas." };
  if (next === current) return { error: "Yangi parol eskisidan farq qilsin." };

  const { data } = await db().from("users").select("password_hash").eq("id", user.id).single();
  if (!data || !verifyPassword(current, data.password_hash as string)) return { error: "Hozirgi parol noto'g'ri." };

  const passwordHash = hashPassword(next);
  const update: Record<string, string> = { password_hash: passwordHash };
  if (user.role === "student") update.password_enc = encryptPassword(next);
  const { error } = await db().from("users").update(update).eq("id", user.id);
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };

  // Sessions carry a piece of the password hash, so the old cookie stops working: issue a new one.
  await startSession(user.id, passwordHash);
  return { ok: true };
}
