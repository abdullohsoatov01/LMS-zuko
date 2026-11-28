import { redirect } from "next/navigation";
import { Gift, History } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db, type RewardOrderRow, type RewardRow } from "@/lib/db";
import { formatDateTime } from "@/lib/schedule";
import { rewardImages } from "@/lib/rewards";
import { EmptyState } from "@/components/AppShell";
import { Mascot } from "@/components/Mascot";
import { CancelOrderButton, ShopGrid } from "@/components/ShopGrid";
import { XpExchange } from "@/components/XpExchange";
import { spendableXp } from "@/lib/xp-exchange";
import { getEconomy } from "@/lib/economy";

const ORDER_STATUS: Record<RewardOrderRow["status"], { label: string; cls: string }> = {
  pending: { label: "Ustoz beradi", cls: "badge-amber" },
  given: { label: "Olindi ✓", cls: "badge-green" },
  cancelled: { label: "Bekor qilindi, 🐭 qaytdi", cls: "badge-gray" },
};

const EARN = [
  { emoji: "🙋", text: "Darsda faol qatnash" },
  { emoji: "🏠", text: "Uyga vazifani bajar" },
  { emoji: "📝", text: "Mavzu testini yaxshi yech" },
  { emoji: "🤝", text: "Do'stlaringga yordam ber" },
];

export default async function ShopPage() {
  const econ = await getEconomy();
  const user = await requireUser();
  if (user.role === "teacher") redirect("/teacher/shop");
  if (!user.class_id) return <EmptyState>Sen hali guruhga qo'shilmagansan.</EmptyState>;

  const { data: cls } = await db().from("classes").select("teacher_id").eq("id", user.class_id).maybeSingle();
  const teacherId = (cls?.teacher_id as string | undefined) ?? "";
  const [{ data: rewardData }, { data: orderData }, { data: miceRow }, { data: miceData }, images] = await Promise.all([
    db().from("rewards").select("*").eq("teacher_id", teacherId).eq("active", true).order("price"),
    db().from("reward_orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30),
    db().from("users").select("mice").eq("id", user.id).maybeSingle(),
    db().from("mouse_events").select("amount, reason, created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(12),
    rewardImages(),
  ]);
  const rewards = (rewardData ?? []) as RewardRow[];
  const orders = (orderData ?? []) as RewardOrderRow[];
  const balance = (miceRow?.mice as number | undefined) ?? 0;
  const miceEvents = (miceData ?? []) as { amount: number; reason: string; created_at: string }[];

  // How often each gift was bought in the whole school, for the «Mashhur» badge.
  const { data: allOrders } = rewards.length
    ? await db()
        .from("reward_orders")
        .select("reward_id")
        .in(
          "reward_id",
          rewards.map((r) => r.id),
        )
        .neq("status", "cancelled")
    : { data: [] };
  const bought = new Map<string, number>();
  for (const o of (allOrders ?? []) as { reward_id: string }[]) bought.set(o.reward_id, (bought.get(o.reward_id) ?? 0) + 1);

  const { data: orderedRewards } = orders.length
    ? await db()
        .from("rewards")
        .select("id, title, emoji")
        .in(
          "id",
          [...new Set(orders.map((o) => o.reward_id))],
        )
    : { data: [] };
  const rewardName = new Map((orderedRewards ?? []).map((r) => [r.id as string, `${r.emoji} ${r.title}`]));
  const earned = miceEvents.filter((m) => m.amount > 0).reduce((n, m) => n + m.amount, 0);

  return (
    <>
      {/* Wallet */}
      <section className="hero mb-5 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="relative min-w-0 flex-1">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">
            Sichqon do'koni
          </div>
          <h1 className="font-display text-2xl font-bold sm:text-[32px]">Sichqonlaringni sovg'aga almashtir</h1>
          <p className="mt-2 max-w-xl text-[15px] text-[#fff5eb]/75">
            Zuko sichqonlarni juda yaxshi ko'radi 😺 Ustoz darsda sichqon beradi — to'pla va o'zingga yoqqan sovg'ani ol.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {EARN.map((e) => (
              <span key={e.text} className="rounded-full bg-white/10 px-3 py-1 text-sm text-white/90">
                {e.emoji} {e.text}
              </span>
            ))}
          </div>
        </div>
        <div className="relative flex items-center gap-4 rounded-2xl bg-white/10 px-5 py-4 backdrop-blur-sm">
          <Mascot pose="sit" face={balance > 0 ? "love" : "think"} className="w-20" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">Hamyonim</div>
            <div className="font-display text-4xl font-bold">🐭 {balance}</div>
            {earned > 0 && <div className="text-xs text-white/70">Oxirgi kunlarda +{earned} to'plading</div>}
          </div>
        </div>
      </section>

      <div className="mb-5">
        <XpExchange spendable={spendableXp(user)} mice={balance} xpPerPack={econ.xpPerPack} micePerPack={econ.micePerPack} />
      </div>

      {rewards.length === 0 ? (
        <EmptyState pose="sit" face="think">
          Do'kon hali bo'sh. Ustoz tez orada sovg'alar qo'shadi — shu orada sichqon to'playver! 🐭
        </EmptyState>
      ) : (
        <ShopGrid
          balance={balance}
          rewards={rewards.map((r) => ({
            id: r.id,
            emoji: r.emoji,
            title: r.title,
            description: r.description,
            price: r.price,
            stock: r.stock,
            image: images.get(r.id),
            bought: bought.get(r.id) ?? 0,
          }))}
        />
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <h2 className="flex items-center gap-2 border-b border-zinc-200 px-5 py-4 text-lg font-semibold text-zinc-900">
            <Gift size={18} className="text-primary-text" /> Mening xaridlarim
          </h2>
          {orders.length === 0 ? (
            <p className="px-5 py-5 text-sm text-zinc-500">Hali hech narsa olmading. Birinchi sovg'ang qaysi bo'ladi? 🎁</p>
          ) : (
            <ul className="divide-y divide-zinc-200">
              {orders.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-zinc-900">{rewardName.get(o.reward_id) ?? "Sovg'a"}</div>
                    <div className="text-xs text-zinc-500">
                      {formatDateTime(o.created_at)} · 🐭 {o.price}
                    </div>
                  </div>
                  <span className={`badge ${ORDER_STATUS[o.status].cls}`}>{ORDER_STATUS[o.status].label}</span>
                  {o.status === "pending" && <CancelOrderButton orderId={o.id} />}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card overflow-hidden">
          <h2 className="flex items-center gap-2 border-b border-zinc-200 px-5 py-4 text-lg font-semibold text-zinc-900">
            <History size={18} className="text-primary-text" /> Sichqonlarim qayerdan keldi
          </h2>
          {miceEvents.length === 0 ? (
            <p className="px-5 py-5 text-sm text-zinc-500">Hali sichqon yo'q. Darsda faol bo'l — ustoz beradi 🐭</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {miceEvents.map((m, i) => (
                <li key={i} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                  <span className="w-32 shrink-0 text-zinc-500">{formatDateTime(m.created_at)}</span>
                  <span className="min-w-0 flex-1 truncate text-zinc-700">{m.reason || "Ustozdan"}</span>
                  <b className={m.amount > 0 ? "text-emerald-600" : "text-rose-600"}>
                    {m.amount > 0 ? "+" : ""}
                    {m.amount} 🐭
                  </b>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
