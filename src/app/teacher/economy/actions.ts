"use server";

import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth";
import { DEFAULT_ECONOMY, sanitizeEconomy, saveEconomy, type Economy } from "@/lib/economy";

export async function saveEconomySettings(values: Partial<Record<keyof Economy, number>>): Promise<{ error?: string; saved?: Economy }> {
  await requireTeacher();
  try {
    const clean = sanitizeEconomy(values);
    await saveEconomy(clean);
    revalidatePath("/", "layout");
    return { saved: clean };
  } catch (e) {
    return { error: "Saqlab bo'lmadi: " + (e as Error).message };
  }
}

export async function resetEconomySettings(): Promise<{ error?: string; saved?: Economy }> {
  return saveEconomySettings(DEFAULT_ECONOMY);
}
