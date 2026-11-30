import Link from "next/link";
import { Eye, EyeOff, Gift, Trash2 } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db, type RewardOrderRow, type RewardRow } from "@/lib/db";
import { formatDateTime } from "@/lib/schedule";
import { getTeacherClasses } from "@/lib/queries";
import { EmptyState, PageHeader, StatTile } from "@/components/AppShell";
import { ActionButton } from "@/components/Forms";
import { EditRewardButton, OrderButtons } from "@/components/ShopButtons";
import { AddDefaultRewardsButton, NewRewardForm, RewardImageButtons, RewardPicture } from "@/components/RewardImage";
import { deleteReward, setRewardActive } from "@/app/(app)/shop/actions";
import { rewardImages } from "@/lib/rewards";
import { Avatar, avatarEmoji } from "@/components/Avatar";

export default async function TeacherShopPage() {
  const teacher = await requireTeacher();
  const { data: rewardData } = await db().from("rewards").select("*").eq("teacher_id", teacher.id).order("price");
  const rewards = (rewardData ?? []) as RewardRow[];
  const images = await rewardImages();
  const { data: orderData } = rewards.length
    ? await db()
        .from("reward_orders")
        .select("*")
        .in(
          "reward_id",
          rewards.map((r) => r.id),
        )
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [] };
  const orders = (orderData ?? []) as RewardOrderRow[];
  const pending = orders.filter((o) => o.status === "pending");
  const done = orders.filter((o) => o.status !== "pending").slice(0, 20);

  const { data: buyers } = orders.length
    ? await db()
        .from("users")
        .select("id, full_name, avatar, class_id")
        .in(
          "id",
          [...new Set(orders.map((o) => o.user_id))],
        )
    : { data: [] };
  const classes = await getTeacherClasses(teacher.id);
  const groupName = new Map(classes.map((c) => [c.id, c.name]));
  const buyer = new Map(
    (buyers ?? []).map((u) => [u.id as string, `$<Avatar value={u.avatar} /> ${u.full_name} · ${groupName.get(u.class_id as string) ?? ""}`]),
  );
  const rewardTitle = new Map(rewards.map((r) => [r.id, `${r.emoji} ${r.title}`]));
  const live = orders.filter((o) => o.status !== "cancelled");
  const boughtCount = new Map<string, number>();
  for (const o of live) boughtCount.set(o.reward_id, (boughtCount.get(o.reward_id) ?? 0) + 1);
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const givenThisMonth = orders.filter((o) => o.status === "given" && (o.handled_at ?? o.created_at) >= monthStart).length;
  const miceSpent = live.reduce((n, o) => n + o.price, 0);

  return (
    <>
      <PageHeader
        title="Sichqon do'koni"
        mascot="love"
        subtitle="O'quvchilar darsda olgan sichqonlarini 🐭 shu sovg'alarga almashtiradi."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href="/teacher/shop/report" className="btn btn-outline btn-sm">
              📊 Sichqon hisoboti
            </Link>
            <Link href="/teacher/economy" className="btn btn-outline btn-sm">
              ⚙️ Qoidalar
            </Link>
          </div>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={<Gift size={18} />} label="Berilishi kerak" value={pending.length} />
        <StatTile icon={<span className="text-lg">✅</span>} label="Bu oy berildi" value={givenThisMonth} />
        <StatTile icon={<span className="text-lg">🐭</span>} label="Sarflangan sichqon" value={miceSpent} />
        <StatTile icon={<span className="text-lg">🎁</span>} label="Sovg'alar" value={rewards.filter((r) => r.active).length} />
      </div>

      {pending.length > 0 && (
        <section className="card mb-4 overflow-hidden border-primary/40">
          <h2 className="flex items-center gap-2 border-b border-zinc-200 px-5 py-4 text-lg font-semibold text-zinc-900">
            <Gift size={18} className="text-primary-text" /> Berilishi kerak{" "}
            <span className="badge badge-amber">{pending.length}</span>
          </h2>
          <ul className="divide-y divide-zinc-200">
            {pending.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-zinc-900">{rewardTitle.get(o.reward_id)}</div>
                  <div className="text-sm text-zinc-500">
                    {buyer.get(o.user_id)} · {formatDateTime(o.created_at)} · 🐭 {o.price}
                  </div>
                </div>
                <OrderButtons orderId={o.id} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <section>
          {rewards.length === 0 ? (
            <EmptyState
              face="think"
              action={
                <div className="max-w-xs">
                  <AddDefaultRewardsButton compact />
                </div>
              }
            >
              Hali sovg'a yo'q. Tayyor sovg'alarni bir bosishda qo'shing yoki o'ngdagi formadan o'zingiznikini qo'shing.
            </EmptyState>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {rewards.map((r) => (
                <li key={r.id} className={`card overflow-hidden ${r.active ? "" : "opacity-60"}`}>
                  <RewardPicture image={images.get(r.id)} emoji={r.emoji} title={r.title} className="h-32" />
                  <div className="flex items-start gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-zinc-900">
                        {r.emoji} {r.title}
                      </div>
                      <div className="flex items-center gap-1 text-sm font-bold text-amber-600">
                        🐭 {r.price}
                        <span className="ml-2 font-normal text-zinc-400">
                          {r.stock === null ? "cheklanmagan" : `${r.stock} ta qoldi`}
                          {boughtCount.get(r.id) ? ` · ${boughtCount.get(r.id)} marta olingan` : ""}
                        </span>
                      </div>
                      {r.description && <p className="mt-1 text-sm text-zinc-500">{r.description}</p>}
                    </div>
                    <div className="flex shrink-0 flex-wrap justify-end gap-1">
                      <EditRewardButton
                        reward={{ id: r.id, emoji: r.emoji, title: r.title, price: r.price, stock: r.stock, description: r.description }}
                      />
                      <RewardImageButtons rewardId={r.id} hasImage={images.has(r.id)} />
                      <ActionButton
                        action={setRewardActive.bind(null, r.id, !r.active)}
                        className="btn btn-ghost btn-sm px-2"
                        title={r.active ? "Yashirish" : "Ko'rsatish"}
                      >
                        {r.active ? <Eye size={16} /> : <EyeOff size={16} />}
                      </ActionButton>
                      <ActionButton
                        action={deleteReward.bind(null, r.id)}
                        confirmText="Sovg'a o'chirilsinmi? Kutilayotgan buyurtmalar uchun sichqonlar qaytariladi."
                        className="btn btn-ghost btn-sm px-2 hover:text-rose-600"
                        title="O'chirish"
                      >
                        <Trash2 size={16} />
                      </ActionButton>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {done.length > 0 && (
            <section className="card mt-4 overflow-hidden">
              <h2 className="border-b border-zinc-200 px-5 py-3 font-semibold text-zinc-900">Oxirgi buyurtmalar</h2>
              <ul className="divide-y divide-zinc-100 text-sm">
                {done.map((o) => (
                  <li key={o.id} className="flex items-center gap-2 px-5 py-2">
                    <span className="flex-1 text-zinc-700">
                      {rewardTitle.get(o.reward_id)} — {buyer.get(o.user_id)}
                    </span>
                    <span className={`badge ${o.status === "given" ? "badge-green" : "badge-gray"}`}>
                      {o.status === "given" ? "Berildi" : "Bekor"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </section>

        <section className="card self-start p-5">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900">Yangi sovg'a</h2>
          <NewRewardForm />
          <div className="my-4 border-t border-dashed border-zinc-200" />
          <AddDefaultRewardsButton compact />
        </section>
      </div>
    </>
  );
}
