"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageSquareText } from "lucide-react";

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard API needs https/localhost; fall back for plain http on a LAN address.
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

function CopyBtn({ text, label, icon, primary = false }: { text: string; label: string; icon: React.ReactNode; primary?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await copy(text);
        setDone(true);
        setTimeout(() => setDone(false), 1800);
      }}
      className={`btn flex-1 ${primary ? "btn-primary" : "btn-outline"}`}
    >
      {done ? <Check size={16} /> : icon} {done ? "Nusxalandi!" : label}
    </button>
  );
}

/**
 * The student's personal bot link. The parent opens it, presses Start, and the bot links that chat to
 * exactly this student (no phone sharing needed), then sends the cabinet button.
 */
export function TelegramLinkBox({
  url,
  linked,
  studentName,
  groupName,
}: {
  url: string;
  linked: number;
  studentName: string;
  groupName: string;
}) {
  const message =
    `Assalomu alaykum! 👋\n\n` +
    `Farzandingiz ${studentName} (${groupName}) Zukko o'quv markazida o'qiydi.\n` +
    `Quyidagi havolani bosing va «Start» tugmasini bosing — Telegram'da uning davomati, baholari, ` +
    `testlari va to'lovlari haqida avtomatik xabar olasiz:\n\n${url}`;

  return (
    <div className="space-y-3 p-5">
      <div className="flex items-center gap-2 text-sm">
        {linked > 0 ? (
          <span className="badge badge-green px-3 py-1">✅ Ota-ona ulangan · {linked} ta chat</span>
        ) : (
          <span className="badge badge-amber px-3 py-1">⏳ Hali hech kim ulanmagan</span>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 dark:border-sky-800 dark:bg-sky-950">
        <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-sky-800 dark:text-sky-200">{url}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-md p-1 text-sky-700 hover:bg-sky-100 dark:text-sky-300 dark:hover:bg-sky-900"
          title="Telegram'da ochish"
        >
          <ExternalLink size={16} />
        </a>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <CopyBtn text={url} label="Havolani nusxalash" icon={<Copy size={16} />} primary />
        <CopyBtn text={message} label="Xabar matni bilan" icon={<MessageSquareText size={16} />} />
      </div>

      <p className="text-xs leading-relaxed text-zinc-500">
        Havolani ota-onaga yuboring. U bosib «Start» ni bossa, bot uni avtomatik ravishda aynan shu o'quvchiga ulaydi.
        Shundan keyin darsga kelmasa yoki kechiksa, test natijalari va to'lovlar haqida xabar boradi.
      </p>
    </div>
  );
}
