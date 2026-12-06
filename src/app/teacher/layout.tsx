import { requireTeacher } from "@/lib/auth";
import { db, type RewardOrderRow, type RewardRow } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { OrderAlert, type PendingOrder } from "@/components/teacher/OrderAlert";

/** Shop orders still waiting to be handed over, newest first (for the «new order» pop-up). */
async function pendingOrders(teacherId: string): Promise<PendingOrder[]> {
  const { data: rewards } = await db().from("rewards").select("id, title, emoji").eq("teacher_id", teacherId);
  const byId = new Map(((rewards ?? []) as Pick<RewardRow, "id" | "title" | "emoji">[]).map((r) => [r.id, r]));
  if (byId.size === 0) return [];
  const { data } = await db()
    .from("reward_orders")
    .select("id, reward_id, user_id, price, created_at")
    .eq("status", "pending")
    .in("reward_id", [...byId.keys()])
    .order("created_at", { ascending: false })
    .limit(20);
  const orders = (data ?? []) as Pick<RewardOrderRow, "id" | "reward_id" | "user_id" | "price" | "created_at">[];
  if (orders.length === 0) return [];
  const { data: users } = await db().from("users").select("id, full_name, class_id").in("id", [...new Set(orders.map((o) => o.user_id))]);
  const people = new Map(((users ?? []) as { id: string; full_name: string; class_id: string | null }[]).map((u) => [u.id, u]));
  const classIds = [...new Set([...people.values()].map((u) => u.class_id).filter(Boolean))] as string[];
  const { data: cls } = classIds.length ? await db().from("classes").select("id, name").in("id", classIds) : { data: [] };
  const groups = new Map(((cls ?? []) as { id: string; name: string }[]).map((c) => [c.id, c.name]));
  return orders.map((o) => {
    const r = byId.get(o.reward_id)!;
    const u = people.get(o.user_id);
    return {
      id: o.id,
      student: u?.full_name ?? "O'quvchi",
      group: (u?.class_id && groups.get(u.class_id)) || "",
      title: r.title,
      emoji: r.emoji,
      price: o.price,
      at: o.created_at,
    };
  });
}

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const user = await requireTeacher();
  const orders = await pendingOrders(user.id).catch(() => []);
  return (
    <AppShell user={user}>
      {children}
      <OrderAlert orders={orders} />
    </AppShell>
  );
}
