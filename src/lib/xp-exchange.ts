/**
 * XP → mice exchange. The rate: 100 XP buy 1 mouse 🐭 (1 🐭 ≈ 1 000 so'm of prizes) (XP is for learning; mice are the reward currency).
 * Exchanged XP is counted in users.spent_xp; users.xp (leaderboard, level) never goes down.
 */
export const XP_PER_PACK = 100;
export const MICE_PER_PACK = 1;

/** XP the student can still exchange. */
export function spendableXp(user: { xp: number; spent_xp?: number | null }) {
  return Math.max(0, user.xp - (user.spent_xp ?? 0));
}
