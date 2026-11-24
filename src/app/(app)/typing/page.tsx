import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/AppShell";
import { TypingSection } from "@/components/TypingSection";

/** Tez yozish — the students' typing trainer, its own page in the student menu. */
export default async function TypingPage() {
  const user = await requireUser();
  if (user.role === "teacher") redirect("/teacher");
  return (
    <>
      <PageHeader
        title="Tez yozish"
        mascot="cool"
        subtitle="Klaviaturada tez va xatosiz yoz. Kunning birinchi testi +10 XP, yangi rekord +15 XP."
      />
      <TypingSection user={user} />
    </>
  );
}
