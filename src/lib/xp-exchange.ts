/**
 * XP → mice exchange. The rate: 100 XP buy 3 mice 🐭 (XP is for learning; mice are the reward currency).
 * Exchanged XP is counted in users.spent_xp; users.xp (leaderboard, level) never goes down.
 */
export const XP_PER_PACK = 100;
export const MICE_PER_PACK = 3;

/** XP the student can still exchange. */
export function spendableXp(user: { xp: number; spent_xp?: number | null }) {
  return Math.max(0, user.xp - (user.spent_xp ?? 0));
}
