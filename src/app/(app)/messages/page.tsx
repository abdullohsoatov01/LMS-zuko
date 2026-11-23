import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getContacts } from "@/lib/messages";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { ContactList } from "@/components/ContactList";

export default async function MessagesPage() {
  const user = await requireUser();
  const contacts = await getContacts(user);
  // A student has one teacher: go straight to the chat.
  if (user.role === "student" && contacts.length === 1) redirect(`/messages/${contacts[0].id}`);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Xabarlar"
        mascot="happy"
        subtitle={user.role === "teacher" ? "Guruhlaringizdagi o'quvchilar bilan yozishma" : "O'qituvching bilan yozishma"}
      />
      {contacts.length === 0 ? (
        <EmptyState>
          {user.role === "teacher"
            ? "Guruhlaringizda hali o'quvchi yo'q — yozishadigan odam topilmadi."
            : "Sen hali guruhga qo'shilmagansan, shuning uchun yozishadigan o'qituvchi yo'q."}
        </EmptyState>
      ) : (
        <div className="card overflow-hidden">
          <ContactList contacts={contacts} />
        </div>
      )}
    </div>
  );
}
