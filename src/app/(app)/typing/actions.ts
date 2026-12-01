"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { addXp } from "@/lib/queries";
import { todayString } from "@/lib/gamification";

const TYPING_DURATIONS = [15, 30, 60];
const XP_FIRST_TODAY = 10;
const XP_RECORD = 15;

export type TypingSaveResult = { xp: number; record: boolean; best: number; error?: string };

/** Saves a finished test. XP: the first test of the day, and every new personal best. */
export async function saveTypingResult(input: {
  wpm: number;
  raw: number;
  accuracy: number;
  duration: number;
  lang: string;
}): Promise<TypingSaveResult> {
  const user = await requireUser();
  const wpm = Math.round(Number(input.wpm));
  const raw = Math.round(Number(input.raw));
  const accuracy = Math.round(Number(input.accuracy));
  const duration = Number(input.duration);
  const lang = input.lang === "en" ? "en" : "uz";
  // Humans top out around 220 wpm; anything above is a script or a glitch.
  if (!Number.isFinite(wpm) || wpm < 0 || wpm > 220 || raw < wpm || raw > 260) return { xp: 0, record: false, best: 0, error: "bad" };
  if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) return { xp: 0, record: false, best: 0, error: "bad" };
  if (!TYPING_DURATIONS.includes(duration)) return { xp: 0, record: false, best: 0, error: "bad" };

  // Start of today in Tashkent (UTC+5, no daylight saving).
  const since = new Date(`${todayString()}T00:00:00+05:00`).toISOString();
  const [{ data: bestRow }, { count: today }] = await Promise.all([
    db().from("typing_results").select("wpm").eq("user_id", user.id).in("lang", ["uz", "en"]).order("wpm", { ascending: false }).limit(1).maybeSingle(),
    db().from("typing_results").select("id", { count: "exact", head: true }).eq("user_id", user.id).in("lang", ["uz", "en"]).gte("created_at", since),
  ]);
  const previousBest = (bestRow?.wpm as number | undefined) ?? 0;

  const { error } = await db().from("typing_results").insert({ user_id: user.id, wpm, raw, accuracy, duration, lang });
  if (error) return { xp: 0, record: false, best: previousBest, error: error.message };

  // A record only counts with decent accuracy, so mashing keys doesn't pay.
  const record = accuracy >= 85 && wpm > previousBest && previousBest > 0;
  let xp = 0;
  if (user.role === "student") {
    if ((today ?? 0) === 0) xp += XP_FIRST_TODAY;
    if (record) xp += XP_RECORD;
    if (xp) await addXp(user.id, xp);
  }
  revalidatePath("/typing", "layout");
  return { xp, record, best: Math.max(previousBest, accuracy >= 85 ? wpm : 0) };
}
