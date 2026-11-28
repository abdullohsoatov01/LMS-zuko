/** The economy's shape, defaults and limits — pure, safe for client components. Stored values: lib/economy.ts. */

export type Economy = {
  /** Mice for «+» in the lesson journal. */
  miceComing: number;
  /** Mice for the homework «✓». */
  miceHomework: number;
  /** XP → mice exchange: xpPerPack XP buy micePerPack mice. */
  xpPerPack: number;
  micePerPack: number;
  /** Zuko pet prices in mice. */
  petFeed: number;
  petFeast: number;
  petGym: number;
  petGymHard: number;
  /** Budget: what one mouse is worth and the planned mice per student a month. */
  somPerMouse: number;
  planPerStudent: number;
  /** Warn the teacher once a student earns more than this many mice in a month. */
  monthlyWarn: number;
};

export const DEFAULT_ECONOMY: Economy = {
  miceComing: 1,
  miceHomework: 2,
  xpPerPack: 100,
  micePerPack: 1,
  petFeed: 1,
  petFeast: 3,
  petGym: 2,
  petGymHard: 5,
  somPerMouse: 1000,
  planPerStudent: 19.5,
  monthlyWarn: 40,
};

/** Limits for the settings form (and for sanitizing what's saved). */
export const ECONOMY_LIMITS: Record<keyof Economy, [number, number]> = {
  miceComing: [0, 50],
  miceHomework: [0, 50],
  xpPerPack: [1, 10000],
  micePerPack: [0, 100],
  petFeed: [0, 100],
  petFeast: [0, 100],
  petGym: [0, 100],
  petGymHard: [0, 100],
  somPerMouse: [1, 1_000_000],
  planPerStudent: [0, 1000],
  monthlyWarn: [1, 10000],
};

export function sanitizeEconomy(raw: Partial<Record<keyof Economy, unknown>>): Economy {
  const out = { ...DEFAULT_ECONOMY };
  for (const key of Object.keys(DEFAULT_ECONOMY) as (keyof Economy)[]) {
    const v = Number(raw[key]);
    if (!Number.isFinite(v)) continue;
    const [lo, hi] = ECONOMY_LIMITS[key];
    out[key] = Math.min(hi, Math.max(lo, key === "planPerStudent" ? Math.round(v * 10) / 10 : Math.round(v)));
  }
  return out;
}

