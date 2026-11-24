import { db } from "./db";
import { PET_REASONS, computePet, type PetState } from "./pet-rules";

/** The pet's state, rebuilt from its mouse_events (see pet-rules.ts). */
export async function getPet(userId: string): Promise<PetState> {
  const { data } = await db().from("mouse_events").select("reason, created_at").eq("user_id", userId).in("reason", PET_REASONS);
  return computePet((data ?? []) as { reason: string; created_at: string }[]);
}
