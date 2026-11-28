/**
 * Zuko as a pet: the student feeds him with mice 🐭 (he gets fat) and takes him to the gym
 * (fat turns into muscle, stage by stage). Pure rules, safe for client and server.
 *
 * Every action is a mouse_events row with one of the exact reasons below (amount = −price),
 * so the pet's state is rebuilt from that log: no extra table, and the mice history shows it.
 */

export type PetActionId = "feed" | "feast" | "gym" | "gym-hard";

export const PET_ACTIONS: Record<
  PetActionId,
  { label: string; emoji: string; price: number; fat: number; strength: number; needFat: number; reason: string; hint: string }
> = {
  feed: { label: "Sichqon berish", emoji: "🐭", price: 1, fat: 1, strength: 0, needFat: 0, reason: "Zuko · sichqon yedi", hint: "+1 to'yimlilik" },
  feast: { label: "Katta ziyofat", emoji: "🍗", price: 3, fat: 4, strength: 0, needFat: 0, reason: "Zuko · katta ziyofat", hint: "+4 to'yimlilik" },
  gym: { label: "Mashq", emoji: "🏋️", price: 2, fat: -1, strength: 1, needFat: 1, reason: "Zuko · zalda mashq", hint: "1 yog' → +1 kuch" },
  "gym-hard": { label: "Og'ir mashq", emoji: "💪", price: 5, fat: -2, strength: 3, needFat: 2, reason: "Zuko · og'ir mashq", hint: "2 yog' → +3 kuch" },
};

export const PET_REASONS = Object.values(PET_ACTIONS).map((a) => a.reason);

/** Prices come from the teacher's economy settings; PET_ACTIONS holds the defaults. */
export function petPrices(e: { petFeed: number; petFeast: number; petGym: number; petGymHard: number }): Record<PetActionId, number> {
  return { feed: e.petFeed, feast: e.petFeast, gym: e.petGym, "gym-hard": e.petGymHard };
}
export const MAX_FAT = 12;
/** Without food he slims down by one every this many hours. */
const DIGEST_HOURS = 72;

export const STRENGTH_STAGES = [
  { min: 0, name: "Oddiy mushuk", emoji: "🐱" },
  { min: 3, name: "Sportchi", emoji: "🏃" },
  { min: 8, name: "Kuchli", emoji: "💪" },
  { min: 15, name: "Kachok", emoji: "🏋️" },
  { min: 25, name: "Supermushuk", emoji: "🦸" },
] as const;

export const FAT_STAGES = [
  { min: 0, name: "Och", emoji: "😿" },
  { min: 1, name: "Chaqqon", emoji: "🐈" },
  { min: 4, name: "To'la", emoji: "😺" },
  { min: 7, name: "Semiz", emoji: "🍔" },
  { min: 10, name: "Juda semiz", emoji: "🐷" },
] as const;

export type PetState = {
  fat: number;
  strength: number;
  /** 0..4 index into STRENGTH_STAGES */
  muscle: number;
  stage: (typeof STRENGTH_STAGES)[number];
  next: (typeof STRENGTH_STAGES)[number] | null;
  fatStage: (typeof FAT_STAGES)[number];
  lastFed: string | null;
  meals: number;
  workouts: number;
};

const stageOf = <T extends { min: number }>(list: readonly T[], v: number) => [...list].reverse().find((s) => v >= s.min)!;

/** Rebuilds the pet from its events (oldest first is not required). */
export function computePet(events: { reason: string; created_at: string }[], now = Date.now()): PetState {
  const byReason = new Map(Object.values(PET_ACTIONS).map((a) => [a.reason, a]));
  const list = events.filter((e) => byReason.has(e.reason)).sort((a, b) => a.created_at.localeCompare(b.created_at));
  let fat = 0;
  let strength = 0;
  let meals = 0;
  let workouts = 0;
  let lastFed: string | null = null;
  let last = 0;
  const period = DIGEST_HOURS * 3600e3;
  // Whole digestion periods since `last` each take one point of fat; `last` advances by what was used.
  const digest = (until: number) => {
    if (!last) return;
    const k = Math.floor((until - last) / period);
    if (k > 0) {
      fat = Math.max(0, fat - k);
      last += k * period;
    }
  };
  for (const e of list) {
    const t = Date.parse(e.created_at);
    digest(t);
    // The digestion clock restarts at each meal; workouts don't stop it.
    const a = byReason.get(e.reason)!;
    fat = Math.min(MAX_FAT, Math.max(0, fat + a.fat));
    strength += a.strength;
    if (a.fat > 0) {
      meals++;
      lastFed = e.created_at;
      last = t;
    } else {
      workouts++;
    }
  }
  digest(now);
  const stage = stageOf(STRENGTH_STAGES, strength);
  const i = STRENGTH_STAGES.indexOf(stage);
  return {
    fat,
    strength,
    muscle: i,
    stage,
    next: STRENGTH_STAGES[i + 1] ?? null,
    fatStage: stageOf(FAT_STAGES, fat),
    lastFed,
    meals,
    workouts,
  };
}
