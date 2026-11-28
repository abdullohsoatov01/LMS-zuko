import { GROQ_MODEL } from "./qorinvoy";

/** One message for Groq's OpenAI-style chat API. */
export type GroqMessage = { role: "system" | "user" | "assistant"; content: string };

const STREAM_HEADERS = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" };

export function plainText(text: string, status = 200) {
  return new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

/**
 * Streams a Groq chat completion to the browser as plain text. `onDone` gets the whole answer once the
 * stream ends (for the chat log); it never blocks or breaks the reply.
 */
export async function groqStream(
  messages: GroqMessage[],
  opts: { maxTokens?: number; effort?: "low" | "medium" | "high"; onDone?: (full: string) => Promise<void> | void } = {},
) {
  let res: Response;
  try {
    res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY!.trim()}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: GROQ_MODEL,
        stream: true,
        reasoning_effort: opts.effort ?? "low",
        max_completion_tokens: opts.maxTokens ?? 2000,
        messages,
      }),
    });
  } catch (error) {
    console.error("qorinvoy groq fetch", error);
    return plainText("Miyov, aloqa uzildi 😿 Birozdan keyin qayta yozing.");
  }
  if (!res.ok || !res.body) {
    console.error("qorinvoy groq", res.status, await res.text().catch(() => ""));
    return plainText(
      res.status === 429
        ? "Hozir juda ko'pchilik men bilan gaplashyapti 😅 Bir daqiqadan keyin yozing."
        : res.status === 401
          ? "AI kaliti noto'g'ri — ustozga ayting 🙏"
          : "Miyov, nimadir buzildi 😿 Birozdan keyin qayta yozing.",
    );
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  let full = "";
  let finished = false;
  const finish = async () => {
    if (finished) return;
    finished = true;
    try {
      await opts.onDone?.(full);
    } catch (e) {
      console.error("qorinvoy onDone", e);
    }
  };
  const out = new ReadableStream<Uint8Array>({
    async pull(controller) {
      for (;;) {
        const { done, value } = await reader.read().catch(() => ({ done: true, value: undefined }));
        if (done) {
          await finish();
          controller.close();
          return;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        let text = "";
        for (const line of lines) {
          const data = line.startsWith("data:") ? line.slice(5).trim() : "";
          if (!data || data === "[DONE]") continue;
          try {
            text += JSON.parse(data).choices?.[0]?.delta?.content ?? "";
          } catch {}
        }
        if (text) {
          full += text;
          controller.enqueue(encoder.encode(text));
          return;
        }
      }
    },
    async cancel() {
      reader.cancel().catch(() => {});
      await finish();
    },
  });
  return new Response(out, { headers: STREAM_HEADERS });
}
