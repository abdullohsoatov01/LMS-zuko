"use client";

import { useState, useTransition } from "react";
import { PlugZap } from "lucide-react";
import { connectWebhook } from "@/app/teacher/telegram/actions";

export function ConnectWebhookButton({ connected }: { connected: boolean }) {
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className={`btn ${connected ? "btn-outline" : "btn-primary"}`}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const r = await connectWebhook();
            setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: "Bot saytga ulandi!" });
          })
        }
      >
        <PlugZap size={16} /> {pending ? "Ulanmoqda..." : connected ? "Qayta ulash" : "Botni saytga ulash"}
      </button>
      {msg && <span className={`text-sm font-medium ${msg.ok ? "text-emerald-600" : "text-rose-600"}`}>{msg.text}</span>}
    </div>
  );
}
