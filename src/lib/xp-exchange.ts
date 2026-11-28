/**
 * XP the student can still spend (wardrobe, XP → mice). The exchange rate lives in the economy settings (lib/economy.ts).
 * Spent XP is counted in users.spent_xp; users.xp (leaderboard, level) never goes down.
 */
export function spendableXp(user: { xp: number; spent_xp?: number | null }) {
  return Math.max(0, user.xp - (user.spent_xp ?? 0));
}
