import { getCurrentUser } from "@/lib/auth";
import { MAX_TURNS, type ChatTurn } from "@/lib/qorinvoy";
import { groqStream, plainText } from "@/lib/qorinvoy-groq";
import { teacherSnapshot, teacherSystemPrompt } from "@/lib/qorinvoy-teacher";

export const runtime = "nodejs";
export const maxDuration = 60;

/** The teacher's AI helper: knows every group and student, answers in a streamed plain-text reply. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "teacher") return plainText("Faqat ustozlar uchun.", 403);
  if (!process.env.GROQ_API_KEY) return plainText("AI kaliti (GROQ_API_KEY) ulanmagan.");

  let body: { messages?: ChatTurn[] };
  try {
    body = await req.json();
  } catch {
    return plainText("Xato so'rov.", 400);
  }
  const turns = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  while (turns.length && turns[0].role !== "user") turns.shift();
  if (!turns.length || turns[turns.length - 1].role !== "user") return plainText("Savol yozing.", 400);

  const snapshot = await teacherSnapshot(user.id).catch(() => "Ma'lumotni olib bo'lmadi.");
  return groqStream(
    [{ role: "system", content: teacherSystemPrompt(user.full_name) }, { role: "system", content: snapshot }, ...turns],
    // Analysis of many students needs more careful reading than a chat with a child.
    { maxTokens: 6000, effort: "medium" },
  );
}
