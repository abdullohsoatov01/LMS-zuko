import Link from "next/link";
import type { Contact } from "@/lib/messages";
import { Avatar } from "@/components/Avatar";

export function ContactList({ contacts, activeId }: { contacts: Contact[]; activeId?: string }) {
  return (
    <ul className="divide-y divide-zinc-100">
      {contacts.map((c) => (
        <li key={c.id}>
          <Link
            href={`/messages/${c.id}`}
            className={`flex items-center gap-3 px-4 py-3 transition hover:bg-zinc-50 ${c.id === activeId ? "bg-primary-soft" : ""}`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xl"><Avatar value={c.avatar} /></span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className={`truncate text-[15px] ${c.unread ? "font-bold text-zinc-900" : "font-medium text-zinc-900"}`}>
                  {c.full_name}
                </span>
                {c.group && <span className="badge badge-gray shrink-0">{c.group}</span>}
              </div>
              <div className="truncate text-sm text-zinc-500">
                {c.lastText ?? (c.role === "teacher" ? "O'qituvchi" : "Hali xabar yo'q")}
              </div>
            </div>
            {c.unread > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-white">{c.unread}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
