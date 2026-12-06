import { requireUser } from "@/lib/auth";
import { db, type AnnouncementRow } from "@/lib/db";
import { showBody, signMedia } from "@/lib/attachments";
import { formatDateTime } from "@/lib/schedule";
import { AppShell } from "@/components/AppShell";
import { AnnouncementPopup } from "@/components/AnnouncementPopup";
import { Qorinvoy } from "@/components/Qorinvoy";

/** The student's newest announcement from the last 7 days (for the greeting pop-up). */
async function latestAnnouncement(classId: string | null) {
  if (!classId) return null;
  const since = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const { data } = await db()
    .from("announcements")
    .select("*")
    .eq("class_id", classId)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const a = data as AnnouncementRow | null;
  if (!a) return null;
  const shown = showBody(a.body ?? "", await signMedia([a.body ?? ""]));
  return { id: a.id, title: a.title, date: formatDateTime(a.created_at), ...shown };
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const ann = user.role === "student" ? await latestAnnouncement(user.class_id).catch(() => null) : null;
  return (
    <AppShell user={user}>
      {children}
      {ann && <AnnouncementPopup {...ann} />}
      {user.role === "student" && <Qorinvoy name={user.full_name.split(" ")[0] || user.full_name} />}
    </AppShell>
  );
}
