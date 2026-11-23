import { Eye, EyeOff, Gift, Trash2, Zap } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db, type RewardOrderRow, type RewardRow } from "@/lib/db";
import { formatDateTime } from "@/lib/schedule";
import { getTeacherClasses } from "@/lib/queries";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { ActionButton, ActionForm, Field } from "@/components/Forms";
import { OrderButtons } from "@/components/ShopButtons";
import { createReward, deleteReward, setRewardActive } from "@/app/(app)/shop/actions";

export default async function TeacherShopPage() {
  const teacher = await requireTeacher();
  const { data: rewardData } = await db().from("rewards").select("*").eq("teacher_id", teacher.id).order("price");
  const rewards = (rewardData ?? []) as RewardRow[];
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
    (buyers ?? []).map((u) => [u.id as string, `${u.avatar} ${u.full_name} · ${groupName.get(u.class_id as string) ?? ""}`]),
  );
  const rewardTitle = new Map(rewards.map((r) => [r.id, `${r.emoji} ${r.title}`]));

  return (
    <>
      <PageHeader title="XP do'koni" mascot="love" subtitle="O'quvchilar XP'ni shu sovg'alarga almashtiradi." />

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
                    {buyer.get(o.user_id)} · {formatDateTime(o.created_at)} · {o.price} XP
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
            <EmptyState face="think">Hali sovg'a yo'q. O'ngdagi formadan birinchisini qo'shing: ruchka, stiker, darsdan 5 daqiqa oldin chiqish…</EmptyState>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {rewards.map((r) => (
                <li key={r.id} className={`card p-4 ${r.active ? "" : "opacity-60"}`}>
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">{r.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-zinc-900">{r.title}</div>
                      <div className="flex items-center gap-1 text-sm font-bold text-amber-600">
                        <Zap size={13} /> {r.price} XP
                        <span className="ml-2 font-normal text-zinc-400">
                          {r.stock === null ? "cheklanmagan" : `${r.stock} ta qoldi`}
                        </span>
                      </div>
                      {r.description && <p className="mt-1 text-sm text-zinc-500">{r.description}</p>}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <ActionButton
                        action={setRewardActive.bind(null, r.id, !r.active)}
                        className="btn btn-ghost btn-sm px-2"
                        title={r.active ? "Yashirish" : "Ko'rsatish"}
                      >
                        {r.active ? <Eye size={16} /> : <EyeOff size={16} />}
                      </ActionButton>
                      <ActionButton
                        action={deleteReward.bind(null, r.id)}
                        confirmText="Sovg'a o'chirilsinmi? Kutilayotgan buyurtmalar uchun XP qaytariladi."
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
          <ActionForm action={createReward} submitLabel="Qo'shish" successText="Sovg'a qo'shildi!">
            <div className="grid grid-cols-[80px_1fr] gap-3">
              <Field label="Emoji" htmlFor="emoji">
                <input id="emoji" name="emoji" className="input text-center text-xl" defaultValue="🎁" maxLength={8} />
              </Field>
              <Field label="Nomi" htmlFor="title">
                <input id="title" name="title" className="input" maxLength={80} required placeholder="Zukko stikeri" />
              </Field>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Field label="Narxi (XP)" htmlFor="price">
                <input id="price" name="price" type="number" min={1} className="input" required placeholder="200" />
              </Field>
              <Field label="Soni" htmlFor="stock" hint="Bo'sh — cheklanmagan">
                <input id="stock" name="stock" type="number" min={0} className="input" />
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Tavsif" htmlFor="description">
                <textarea id="description" name="description" rows={2} className="input" maxLength={300} />
              </Field>
            </div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
