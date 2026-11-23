import { Megaphone, Pin, PinOff, Trash2 } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db, type AnnouncementRow } from "@/lib/db";
import { getTeacherClasses } from "@/lib/queries";
import { formatDateTime } from "@/lib/schedule";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { ActionButton, ActionForm, Field } from "@/components/Forms";
import { Markdown } from "@/components/Markdown";
import { ClassFilter } from "@/components/teacher/ClassFilter";
import { createAnnouncement, deleteAnnouncement, togglePin } from "./actions";

export default async function AnnouncementsPage({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  const teacher = await requireTeacher();
  const classes = await getTeacherClasses(teacher.id);
  const { class: classParam } = await searchParams;
  const current = classes.find((c) => c.id === classParam)?.id ?? null;
  const ids = current ? [current] : classes.map((c) => c.id);

  const { data } = ids.length
    ? await db()
        .from("announcements")
        .select("*")
        .in("class_id", ids)
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false })
    : { data: [] };
  const rows = (data ?? []) as AnnouncementRow[];
  const groupName = new Map(classes.map((c) => [c.id, c.name]));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="E'lonlar" mascot="wow" subtitle="O'quvchilar e'lonni bosh sahifasida ko'radi." />

      {classes.length === 0 ? (
        <EmptyState>Avval «Guruhlar» bo'limida guruh yarating — keyin e'lon yozish mumkin bo'ladi.</EmptyState>
      ) : (
        <>
          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-900">
              <Megaphone size={18} className="text-primary-text" /> Yangi e'lon
            </h2>
            <ActionForm action={createAnnouncement} submitLabel="E'lon qilish" successText="E'lon joylandi!">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Guruh" htmlFor="class_id">
                  <select id="class_id" name="class_id" className="input" defaultValue={current ?? "all"}>
                    <option value="all">Barcha guruhlarga</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Sarlavha" htmlFor="title">
                  <input id="title" name="title" className="input" maxLength={120} required placeholder="Ertaga dars 17:00 da" />
                </Field>
              </div>
              <div className="mt-4">
                <Field label="Matn" htmlFor="body" hint="Markdown ishlaydi: **qalin**, ro'yxatlar, havolalar.">
                  <textarea id="body" name="body" rows={4} className="input" maxLength={4000} />
                </Field>
              </div>
              <label className="mt-3 flex items-center gap-2 text-sm text-zinc-700">
                <input type="checkbox" name="pinned" className="h-4 w-4 accent-[#ff6a13]" /> Yuqoriga mahkamlash
              </label>
              <label className="mt-2 flex items-center gap-2 text-sm text-zinc-700">
                <input type="checkbox" name="notify_parents" className="h-4 w-4 accent-[#ff6a13]" /> Ota-onalarga Telegram'da ham
                yuborish
              </label>
            </ActionForm>
          </section>

          <div className="mt-6">
            <ClassFilter classes={classes} current={current} basePath="/teacher/announcements" allowAll />
          </div>

          {rows.length === 0 ? (
            <EmptyState face="think">Hali e'lon yo'q. Birinchi e'lonni yuqorida yozing.</EmptyState>
          ) : (
            <ul className="space-y-3">
              {rows.map((a) => (
                <li key={a.id} className={`card p-5 ${a.pinned ? "border-primary/40" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {a.pinned && <Pin size={14} className="text-primary-text" />}
                        <span className="font-semibold text-zinc-900">{a.title}</span>
                        <span className="badge badge-gray">{groupName.get(a.class_id)}</span>
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-400">{formatDateTime(a.created_at)}</div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <ActionButton
                        action={togglePin.bind(null, a.id)}
                        className="btn btn-ghost btn-sm px-2"
                        title={a.pinned ? "Mahkamlashni olib tashlash" : "Mahkamlash"}
                      >
                        {a.pinned ? <PinOff size={16} /> : <Pin size={16} />}
                      </ActionButton>
                      <ActionButton
                        action={deleteAnnouncement.bind(null, a.id)}
                        confirmText="E'lon o'chirilsinmi?"
                        className="btn btn-ghost btn-sm px-2 hover:text-rose-600"
                        title="O'chirish"
                      >
                        <Trash2 size={16} />
                      </ActionButton>
                    </div>
                  </div>
                  {a.body && <Markdown className="mt-2 !text-[15px]">{a.body}</Markdown>}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
