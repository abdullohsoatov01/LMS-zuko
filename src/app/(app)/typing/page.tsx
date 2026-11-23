import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

// Tez yozish now lives on the student's profile; old links land there. Teachers don't have it.
export default async function TypingPage() {
  const user = await requireUser();
  redirect(user.role === "teacher" ? "/teacher" : "/profile#tez-yozish");
}
