import { db } from "./db";
import { ITEMS, isWearable, type Slot, type Wear } from "./wardrobe-items";

/**
 * Ownership lives in the achievements table, so no new SQL is needed:
 *   badge_id "cos:<itemId>"          — the student owns the item
 *   badge_id "wear:<slot>:<itemId>"  — it is equipped (one per slot)
 * getBadgeIds() in queries.ts hides both prefixes from the badge list.
 */
export const OWN = "cos:";
export const WEAR = "wear:";

export type Wardrobe = { owned: string[]; wear: Wear };

export function parseWardrobe(badgeIds: string[]): Wardrobe {
  const owned = badgeIds.filter((b) => b.startsWith(OWN)).map((b) => b.slice(OWN.length));
  const wear: Wear = {};
  for (const b of badgeIds) {
    if (!b.startsWith(WEAR)) continue;
    const [, slot, id] = b.split(":");
    const sl = slot as Slot;
    if (isWearable(sl) && owned.includes(id) && ITEMS.some((i) => i.id === id && i.slot === sl)) wear[sl] = id;
  }
  return { owned, wear };
}

export async function getWardrobe(userId: string): Promise<Wardrobe> {
  const { data } = await db().from("achievements").select("badge_id").eq("user_id", userId).or(`badge_id.like.${OWN}*,badge_id.like.${WEAR}*`);
  return parseWardrobe((data ?? []).map((r) => r.badge_id as string));
}

/** Equipped items of many students at once (leaderboard). */
export async function getWears(userIds: string[]): Promise<Map<string, Wear>> {
  if (userIds.length === 0) return new Map();
  const { data } = await db()
    .from("achievements")
    .select("user_id, badge_id")
    .in("user_id", userIds)
    .or(`badge_id.like.${OWN}*,badge_id.like.${WEAR}*`);
  const byUser = new Map<string, string[]>();
  for (const r of data ?? []) {
    const list = byUser.get(r.user_id as string) ?? [];
    list.push(r.badge_id as string);
    byUser.set(r.user_id as string, list);
  }
  return new Map([...byUser].map(([id, badges]) => [id, parseWardrobe(badges).wear]));
}
