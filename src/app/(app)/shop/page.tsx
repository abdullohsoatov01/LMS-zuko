import { redirect } from "next/navigation";
import { Gift, Zap } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db, type RewardOrderRow, type RewardRow } from "@/lib/db";
import { formatDateTime } from "@/lib/schedule";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { BuyButton } from "@/components/ShopButtons";

const ORDER_STATUS: Record<RewardOrderRow["status"], { label: string; cls: string }> = {
  pending: { label: "Ustoz beradi", cls: "badge-amber" },
  given: { label: "Olindi", cls: "badge-green" },
  cancelled: { label: "Bekor qilindi, XP qaytdi", cls: "badge-gray" },
};

export default async function ShopPage() {
  const user = await requireUser();
  if (user.role === "teacher") redirect("/teacher/shop");
  if (!user.class_id) return <EmptyState>Sen hali guruhga qo'shilmagansan.</EmptyState>;

  const { data: cls } = await db().from("classes").select("teacher_id").eq("id", user.class_id).maybeSingle();
  const [{ data: rewardData }, { data: orderData }] = await Promise.all([
    db().from("rewards").select("*").eq("teacher_id", cls?.teacher_id ?? "").eq("active", true).order("price"),
    db().from("reward_orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
  ]);
  const rewards = (rewardData ?? []) as RewardRow[];
  const orders = (orderData ?? []) as RewardOrderRow[];
  const balance = Math.max(0, user.xp - user.spent_xp);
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

  return (
    <>
      <PageHeader
        title="XP do'koni"
        mascot="love"
        subtitle="To'plagan XP'ingni sovg'aga almashtir. Daraja va reyting kamaymaydi!"
        actions={
          <span className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2 text-lg font-bold text-amber-700">
            <Zap size={18} /> {balance} XP
          </span>
        }
      />

      {rewards.length === 0 ? (
        <EmptyState pose="sit" face="think">
          Do'kon hali bo'sh. Ustoz tez orada sovg'alar qo'shadi — shu orada XP to'playver! ⚡
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rewards.map((r) => (
            <div key={r.id} className="card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-3xl">
                  {r.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-zinc-900">{r.title}</h3>
                  <div className="mt-0.5 flex items-center gap-1 text-sm font-bold text-amber-600">
                    <Zap size={14} /> {r.price} XP
                  </div>
                </div>
              </div>
              {r.description && <p className="mt-3 text-sm text-zinc-600">{r.description}</p>}
              <p className="mt-2 text-xs text-zinc-400">
                {r.stock === null ? "Cheklanmagan" : r.stock > 0 ? `Qoldi: ${r.stock} ta` : "Tugagan"}
              </p>
              <div className="mt-auto pt-4">
                {r.stock !== null && r.stock <= 0 ? (
                  <button type="button" disabled className="btn btn-outline w-full">
                    Tugagan
                  </button>
                ) : (
                  <BuyButton rewardId={r.id} price={r.price} balance={balance} title={r.title} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {orders.length > 0 && (
        <section className="card mt-6 overflow-hidden">
          <h2 className="flex items-center gap-2 border-b border-zinc-200 px-5 py-4 text-lg font-semibold text-zinc-900">
            <Gift size={18} className="text-primary-text" /> Mening xaridlarim
          </h2>
          <ul className="divide-y divide-zinc-200">
            {orders.map((o) => (
              <li key={o.id} className="flex items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-zinc-900">{rewardName.get(o.reward_id) ?? "Sovg'a"}</div>
                  <div className="text-xs text-zinc-500">
                    {formatDateTime(o.created_at)} · {o.price} XP
                  </div>
                </div>
                <span className={`badge ${ORDER_STATUS[o.status].cls}`}>{ORDER_STATUS[o.status].label}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
