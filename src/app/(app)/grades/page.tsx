import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

// The students' «Baholarim» page was removed; old links land on the profile (teachers keep their Jurnal).
export default async function GradesPage() {
  const user = await requireUser();
  redirect(user.role === "teacher" ? "/teacher/grades" : "/profile");
}
