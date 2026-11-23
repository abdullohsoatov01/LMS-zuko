"use server";

import { redirect } from "next/navigation";
import { db, isConfigured } from "@/lib/db";
import { endSession, startSession } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/session";
import { USERNAME_RE, loginKey } from "@/lib/credentials";

export type FormState = { error?: string } | undefined;

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!isConfigured()) return { error: "Sayt hali sozlanmagan (Supabase kalitlari yo'q)." };
  const username = loginKey(String(form.get("username") ?? ""));
  const password = String(form.get("password") ?? "");

  const { data: found } = await db()
    .from("users")
    .select("id, role, password_hash, status")
    .eq("username", username)
    .maybeSingle();
  const user = found ?? (await createTeacherFromEnv(username, password));
  if (!user || !verifyPassword(password, user.password_hash)) {
    return { error: "Login yoki parol noto'g'ri. Qaytadan urinib ko'r." };
  }
  if ("status" in user && user.status === "left") {
    return { error: "Bu akkaunt arxivga o'tkazilgan. O'qituvchingizga murojaat qiling." };
  }

  await startSession(user.id, user.password_hash);
  redirect(user.role === "teacher" ? "/teacher" : "/dashboard");
}

export async function logout() {
  await endSession();
  redirect("/login");
}

/**
 * There is no sign-up page: the teacher account comes from TEACHER_LOGIN / TEACHER_PASSWORD
 * and is created the first time someone logs in with exactly those credentials.
 */
async function createTeacherFromEnv(username: string, password: string) {
  const login = process.env.TEACHER_LOGIN?.trim().toLowerCase();
  const expected = process.env.TEACHER_PASSWORD;
  if (!login || !expected || !USERNAME_RE.test(login) || username !== login || password !== expected) return null;

  const fullName = process.env.TEACHER_NAME?.trim() || "O'qituvchi";
  const { data } = await db()
    .from("users")
    .insert({ role: "teacher", username: login, full_name: fullName, password_hash: hashPassword(password), avatar: "🎓" })
    .select("id, role, password_hash")
    .single();
  return data;
}
