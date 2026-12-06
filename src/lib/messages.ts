import { db, type User } from "./db";
import { getTeacherClasses } from "./queries";
import { previewText } from "./attachments";

export type Contact = Pick<User, "id" | "full_name" | "avatar" | "role"> & {
  group?: string;
  unread: number;
  lastAt: string | null;
  lastText: string | null;
};

/** Who the user may write to: a student → their group's teacher; a teacher → students of their groups. */
export async function allowedContactIds(user: User): Promise<{ ids: string[]; groupOf: Map<string, string> }> {
  if (user.role === "student") {
    if (!user.class_id) return { ids: [], groupOf: new Map() };
    const { data } = await db().from("classes").select("teacher_id, name").eq("id", user.class_id).maybeSingle();
    return { ids: data ? [data.teacher_id as string] : [], groupOf: new Map() };
  }
  const classes = await getTeacherClasses(user.id);
  if (classes.length === 0) return { ids: [], groupOf: new Map() };
  const { data } = await db()
    .from("users")
    .select("id, class_id")
    .eq("role", "student")
    .in(
      "class_id",
      classes.map((c) => c.id),
    );
  const name = new Map(classes.map((c) => [c.id, c.name]));
  const rows = (data ?? []) as { id: string; class_id: string }[];
  return { ids: rows.map((r) => r.id), groupOf: new Map(rows.map((r) => [r.id, name.get(r.class_id) ?? ""])) };
}

export async function canMessage(user: User, otherId: string) {
  return (await allowedContactIds(user)).ids.includes(otherId);
}

export async function getContacts(user: User): Promise<Contact[]> {
  const { ids, groupOf } = await allowedContactIds(user);
  if (ids.length === 0) return [];
  const [{ data: people }, { data: msgs }] = await Promise.all([
    db().from("users").select("id, full_name, avatar, role").in("id", ids),
    db()
      .from("messages")
      .select("sender_id, recipient_id, body, created_at, read_at")
      .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .limit(500),
  ]);
  const contacts = ((people ?? []) as Contact[]).map((p) => {
    const thread = (msgs ?? []).filter((m) => m.sender_id === p.id || m.recipient_id === p.id);
    return {
      ...p,
      group: groupOf.get(p.id),
      unread: thread.filter((m) => m.sender_id === p.id && !m.read_at).length,
      lastAt: (thread[0]?.created_at as string) ?? null,
      lastText: thread[0]?.body ? previewText(thread[0].body as string) : null,
    };
  });
  return contacts.sort(
    (a, b) => b.unread - a.unread || (b.lastAt ?? "").localeCompare(a.lastAt ?? "") || a.full_name.localeCompare(b.full_name),
  );
}
