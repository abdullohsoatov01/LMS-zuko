import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { addDays, todayString } from "@/lib/gamification";
import { OWN } from "@/lib/wardrobe";
import { RARITY, wheelItemPool } from "@/lib/wardrobe-items";
import { FREE_PREFIX, LOG_PREFIX, SPIN_COST, parsePrizeCode, prizeOdds } from "@/lib/wheel";
import { PageHeader } from "@/components/AppShell";
import { SpinWheel, type HistoryEntry } from "@/components/SpinWheel";


export default async function WheelPage() {
  const user = await requireUser();
  const student = user.role === "student";
  const today = todayString();

  const [{ data: me }, { data: marks }, { data: logs }] = await Promise.all([
    db().from("users").select("xp, spent_xp").eq("id", user.id).single(),
    db().from("achievements").select("badge_id").eq("user_id", user.id).or(`badge_id.eq.${FREE_PREFIX}${today},badge_id.like.${OWN}*`),
    db()
      .from("achievements")
      .select("badge_id, earned_at")
      .eq("user_id", user.id)
      .like("badge_id", `${LOG_PREFIX}%`)
      .order("earned_at", { ascending: false })
      .limit(10),
  ]);

  const badgeIds = (marks ?? []).map((m) => m.badge_id as string);
  const freeAvailable = student && !badgeIds.includes(`${FREE_PREFIX}${today}`);
  const owned = badgeIds.filter((b) => b.startsWith(OWN)).map((b) => b.slice(OWN.length));
  const spendable = me ? Math.max(0, (me.xp as number) - ((me.spent_xp as number | null) ?? 0)) : 0;
  // Next Tashkent midnight (UTC+5, no daylight saving).
  const nextFreeAt = new Date(`${addDays(today, 1)}T00:00:00+05:00`).getTime();

  const history: HistoryEntry[] = (logs ?? []).flatMap((l) => {
    const code = (l.badge_id as string).slice(LOG_PREFIX.length).split(":").slice(1).join(":");
    const prize = parsePrizeCode(code);
    return prize ? [{ prize, at: l.earned_at as string }] : [];
  });

  const odds = prizeOdds(wheelItemPool(owned));

  return (
    <>
      <PageHeader title="Kunlik baraban 🎡" subtitle="Har kuni 1 marta bepul. Omadingni sinab ko'r!" mascot="love" />

      {!student && (
        <p className="card mb-4 p-4 text-[15px] text-zinc-600">
          Bu sahifa o'quvchilar uchun. O'qituvchi barabanni ko'radi, lekin aylantira olmaydi.
        </p>
      )}

      <SpinWheel
        canSpin={student}
        initialFree={freeAvailable}
        initialSpendable={spendable}
        initialHistory={history}
        nextFreeAt={nextFreeAt}
        cost={SPIN_COST}
      />

      <details className="card mt-4 p-4 text-sm text-zinc-600">
        <summary className="cursor-pointer font-semibold text-zinc-900">Nima chiqishi mumkin?</summary>
        <ul className="mt-3 space-y-1.5">
          {odds.rows.map((r) => (
            <li key={r.label} className="flex justify-between gap-3">
              <span>{r.label}</span>
              <b className="text-zinc-900">{r.pct}%</b>
            </li>
          ))}
          {odds.rarities.map((r) => (
            <li key={r.rarity} className="flex justify-between gap-3">
              <span>
                🎁 Buyum ·{" "}
                <b style={{ color: RARITY[r.rarity].color }}>{r.rarity === "gold" ? "Oltin «???»" : RARITY[r.rarity].name}</b>
              </span>
              <b className="text-zinc-900">{r.pct}%</b>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-zinc-500">Faqat senda yo'q buyumlar chiqadi. Oltin «???» faqat barabandan tushadi!</p>
      </details>
    </>
  );
}
