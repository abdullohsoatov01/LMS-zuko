"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

type Tg = { initData?: string; openTelegramLink?: (url: string) => void; close?: () => void };

/** The centre's card with a copy button, and a way to send the receipt to the bot. */
export function PayByCard({ number, digits, holder, bot }: { number: string; digits: string; holder: string; bot: string | null }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(digits);
    } catch {
      window.prompt("Karta raqami:", digits);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function openBot() {
    if (!bot) return;
    const url = `https://t.me/${bot}`;
    const tg = (window as unknown as { Telegram?: { WebApp?: Tg } }).Telegram?.WebApp;
    // Inside the Mini App: back to the bot chat; elsewhere just open the link.
    if (tg?.initData && tg.openTelegramLink) {
      tg.openTelegramLink(url);
      tg.close?.();
    } else window.open(url, "_blank");
  }

  return (
    <div className="mt-3 rounded-xl border border-dashed border-zinc-300 p-4">
      <div className="text-[13px] font-semibold text-zinc-500">💳 Karta orqali to'lash</div>
      <button
        type="button"
        onClick={copy}
        className="mt-1 flex w-full items-center justify-between gap-3 rounded-lg bg-[#1d1b4b] px-4 py-3 text-left text-white transition active:scale-[0.99]"
      >
        <span>
          <span className="block font-mono text-lg font-bold tracking-wider">{number}</span>
          {holder && <span className="block text-xs text-white/70">{holder}</span>}
        </span>
        <span className="flex items-center gap-1 text-sm font-semibold text-[#ffad73]">
          {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Nusxalandi" : "Nusxalash"}
        </span>
      </button>
      <ol className="mt-3 space-y-1 text-[13px] text-zinc-600">
        <li>1️⃣ Click, Payme yoki bank ilovasidan shu kartaga o'tkazing</li>
        <li>2️⃣ To'lov chekining rasmini botga yuboring</li>
        <li>3️⃣ Ustoz tasdiqlaydi — Telegram'ga xabar keladi ✅</li>
      </ol>
      {bot && (
        <button type="button" onClick={openBot} className="btn btn-primary mt-3 w-full">
          🧾 Chek yuborish
        </button>
      )}
    </div>
  );
}
