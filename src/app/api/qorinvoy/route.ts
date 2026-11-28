import Anthropic from "@anthropic-ai/sdk";
import { getCurrentUser } from "@/lib/auth";
import { getLevel, liveStreak } from "@/lib/gamification";
import {
  DAILY_LIMIT,
  MAX_CHARS,
  MAX_TURNS,
  QORINVOY_MODEL,
  contextNote,
  systemPrompt,
  type BuddyContext,
  type ChatTurn,
} from "@/lib/qorinvoy";
import { lessonBrief, studentSnapshot } from "@/lib/qorinvoy-context";
import { groqStream, plainText as plain } from "@/lib/qorinvoy-groq";
import { appendLog, countToday } from "@/lib/qorinvoy-log";

const STREAM_HEADERS = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" };

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return plain("Avval tizimga kiring.", 401);

  let body: { messages?: ChatTurn[]; path?: string; context?: BuddyContext };
  try {
    body = await req.json();
  } catch {
    return plain("Xato so'rov.", 400);
  }

  // Keep only well-formed turns, newest last, starting with the student.
  const turns = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  while (turns.length && turns[0].role !== "user") turns.shift();
  if (!turns.length || turns[turns.length - 1].role !== "user") return plain("Savol yozing.", 400);

  if (!process.env.GROQ_API_KEY && !process.env.ANTHROPIC_API_KEY) {
    return plain("Miyov… 😴 Men hali uyg'onmadim — ustoz AI kalitini ulashi kerak. Ungacha darslardagi tushuntirishlarni o'qib turing!");
  }

  // The daily limit is counted from the stored chat log, so it holds across restarts and instances.
  if (user.role === "student" && (await countToday(user.id)) >= DAILY_LIMIT) {
    return plain("Bugun juda ko'p gaplashdik, mening qornim ham charchadi 😸 Ertaga yana davom etamiz!");
  }

  const level = getLevel(user.xp);
  const name = user.full_name.split(" ")[0] || user.full_name;
  const path = typeof body.path === "string" ? body.path.slice(0, 200) : "/";
  const ctx = body.context && typeof body.context === "object" ? body.context : undefined;

  const system = systemPrompt({ name, level: level.level, levelName: level.name, xp: user.xp, streak: liveStreak(user) });
  // Page + lesson text + the student's real state, as one note after the newest question.
  const [lesson, snapshot] = await Promise.all([
    lessonBrief(path).catch(() => null),
    user.role === "student" ? studentSnapshot(user).catch(() => "") : Promise.resolve(""),
  ]);
  const note = [contextNote(path, ctx), lesson, snapshot].filter(Boolean).join("\n\n");
  const question = turns[turns.length - 1].content;
  const log = (answer: string) => (user.role === "student" ? appendLog(user.id, { q: question, a: answer, page: path }) : undefined);

  if (process.env.GROQ_API_KEY) {
    return groqStream([{ role: "system", content: system }, ...turns, { role: "system", content: note }], { onDone: log });
  }

  const client = new Anthropic();
  const stream = client.messages.stream({
    model: QORINVOY_MODEL,
    max_tokens: 2000,
    output_config: { effort: "low" },
    system: [
      {
        type: "text",
        text: system,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [
      ...turns,
      // Page context as an operator note after the newest question (keeps the cached prefix intact).
      { role: "system", content: note },
    ] as Anthropic.MessageParam[],
  });

  const encoder = new TextEncoder();
  const out = new ReadableStream<Uint8Array>({
    async start(controller) {
      let wrote = false;
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            wrote = true;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        await log(final.content.map((b) => (b.type === "text" ? b.text : "")).join(""));
        if (final.stop_reason === "refusal" && !wrote) {
          controller.enqueue(encoder.encode("Bu haqda gaplasha olmayman 🙈 Keling, darsga qaytamiz!"));
        }
      } catch (error) {
        let msg = "Miyov, aloqa uzildi 😿 Birozdan keyin qayta yozing.";
        if (error instanceof Anthropic.RateLimitError) msg = "Hozir juda ko'pchilik men bilan gaplashyapti 😅 Bir daqiqadan keyin yozing.";
        else if (error instanceof Anthropic.AuthenticationError) msg = "AI kaliti noto'g'ri — ustozga ayting 🙏";
        console.error("qorinvoy", error);
        controller.enqueue(encoder.encode((wrote ? "\n\n" : "") + msg));
      }
      controller.close();
    },
    cancel() {
      stream.abort();
    },
  });
  return new Response(out, { headers: STREAM_HEADERS });
}
