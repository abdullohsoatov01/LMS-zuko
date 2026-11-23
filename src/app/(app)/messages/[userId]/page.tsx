import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db, type MessageRow } from "@/lib/db";
import { getContacts } from "@/lib/messages";
import { ChatBox } from "@/components/ChatBox";
import { ContactList } from "@/components/ContactList";
import { Mascot } from "@/components/Mascot";

export default async function ChatPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const user = await requireUser();
  const contacts = await getContacts(user);
  const other = contacts.find((c) => c.id === userId);
  if (!other) notFound();

  // Opening the chat marks their messages as read.
  if (other.unread > 0) {
    await db()
      .from("messages")
      .update({ read_at: new Date().toISOString() })
      .eq("sender_id", other.id)
      .eq("recipient_id", user.id)
      .is("read_at", null);
    other.unread = 0;
  }

  const { data } = await db()
    .from("messages")
    .select("*")
    .or(`and(sender_id.eq.${user.id},recipient_id.eq.${other.id}),and(sender_id.eq.${other.id},recipient_id.eq.${user.id})`)
    .order("created_at", { ascending: true })
    .limit(300);
  const messages = (data ?? []) as MessageRow[];
  const showList = user.role === "teacher" || contacts.length > 1;

  return (
    <div className={`grid gap-4 ${showList ? "lg:grid-cols-[300px_1fr]" : "mx-auto max-w-3xl"}`}>
      {showList && (
        <aside className="card hidden max-h-[calc(100vh-4rem)] overflow-y-auto lg:block">
          <ContactList contacts={contacts} activeId={other.id} />
        </aside>
      )}
      <section className="card flex h-[calc(100vh-8rem)] flex-col overflow-hidden lg:h-[calc(100vh-4rem)]">
        <header className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3">
          {showList && (
            <Link href="/messages" className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 lg:hidden" aria-label="Orqaga">
              <ArrowLeft size={18} />
            </Link>
          )}
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 text-xl">{other.avatar}</span>
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold text-zinc-900">{other.full_name}</div>
            <div className="text-xs text-zinc-500">{other.role === "teacher" ? "O'qituvchi" : `O'quvchi${other.group ? ` · ${other.group}` : ""}`}</div>
          </div>
          <Mascot pose="head" face="happy" className="w-9" />
        </header>
        <ChatBox
          meId={user.id}
          otherId={other.id}
          messages={messages.map((m) => ({ id: m.id, mine: m.sender_id === user.id, body: m.body, at: m.created_at, read: !!m.read_at }))}
        />
      </section>
    </div>
  );
}
