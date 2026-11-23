"use client";

import { useEffect, useState, useTransition } from "react";
import { Check, ClipboardCopy, Copy, KeyRound, Send, X } from "lucide-react";
import { getBotLink, resetStudentPassword } from "@/app/teacher/actions";

export type StudentInfo = {
  id: string;
  avatar: string;
  full_name: string;
  username: string;
  /** null when the student was added before passwords were stored (reset to get one). */
  password: string | null;
  group: string;
  phone: string;
  parent_phone: string;
  age: string;
  xp: number;
  level: number;
  lessons: string;
  attendance: string;
  streak: string;
  last_active: string;
  created_at: string;
  /** "Faol", "Muzlatilgan"… */
  status?: string;
  balance?: string;
  /** Lines like "12.11.2026 — Python-2 guruhiga o'tkazildi", newest first. */
  history?: string[];
};

function escapeHtml(text: string) {
  return text.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);
}

/** Writes rich HTML (for Word, Telegram Desktop, Google Docs) plus plain text (for everything else). */
async function writeClipboard(text: string, html?: string) {
  try {
    if (html && typeof ClipboardItem !== "undefined") {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": new Blob([text], { type: "text/plain" }),
          "text/html": new Blob([html], { type: "text/html" }),
        }),
      ]);
    } else {
      await navigator.clipboard.writeText(text);
    }
  } catch {
    // The Clipboard API only works on https/localhost; fall back for e.g. http://192.168.x.x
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

type Credentials = { full_name: string; group: string; username: string; password: string };

function credentialsText(s: Credentials, loginUrl: string) {
  const line = "━━━━━━━━━━━━━━━━━━";
  return [
    `🎓 ZUKKO — AI bilan zukko bo'l!`,
    line,
    `👤 O'quvchi:  ${s.full_name}`,
    `👥 Guruh:     ${s.group}`,
    line,
    `🔑 Login:     ${s.username}`,
    `🔒 Parol:     ${s.password}`,
    line,
    `🌐 Kirish:    ${loginUrl}`,
  ].join("\n");
}

function credentialsHtml(s: Credentials, loginUrl: string) {
  const e = escapeHtml;
  const row = (label: string, value: string, mono = false) =>
    `<tr><td style="padding:6px 14px 6px 0;color:#71717a;font-size:13px">${label}</td>` +
    `<td style="padding:6px 0;font-weight:700;font-size:15px;color:#18181b;${
      mono ? "font-family:Consolas,Menlo,monospace;letter-spacing:.5px" : ""
    }">${value}</td></tr>`;
  return (
    `<div style="font-family:Segoe UI,Arial,sans-serif;border:2px dashed #a1a1aa;border-radius:12px;padding:16px 20px;max-width:360px">` +
    `<div style="font-size:12px;font-weight:700;letter-spacing:1px;color:#6366f1;text-transform:uppercase">🎓 Zukko · ${e(s.group)}</div>` +
    `<div style="font-size:20px;font-weight:700;margin:6px 0 10px;color:#18181b">${e(s.full_name)}</div>` +
    `<table style="border-collapse:collapse">` +
    row("🔑 Login", e(s.username), true) +
    row("🔒 Parol", e(s.password), true) +
    row("🌐 Sayt", `<a href="${e(loginUrl)}">${e(loginUrl)}</a>`) +
    `</table></div>`
  );
}

/** Copies name, group, login, password and the login link as a ready-to-send card. */
export function CopyCredentialsButton({ credentials, className = "" }: { credentials: Credentials | null; className?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    if (!credentials) return;
    const loginUrl = `${window.location.origin}/login`;
    await writeClipboard(credentialsText(credentials, loginUrl), credentialsHtml(credentials, loginUrl));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  return (
    <button type="button" onClick={copy} disabled={!credentials} className={`btn btn-primary ${className}`}>
      {copied ? <Check size={16} /> : <ClipboardCopy size={16} />}
      {copied ? "Nusxalandi!" : "Hammasini nusxalash"}
    </button>
  );
}

function CopyButton({ value, label, html }: { value: string; label: string; html?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await writeClipboard(value, html);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={`btn btn-sm px-2 ${copied ? "text-emerald-600" : "btn-ghost"}`}
      title={`${label}ni nusxalash`}
      aria-label={`${label}ni nusxalash`}
    >
      {copied ? <Check size={16} /> : <Copy size={16} />}
    </button>
  );
}

function CredentialRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
      <div className="min-w-0">
        <div className="text-xs text-zinc-500">{label}</div>
        {value ? (
          <div className="truncate font-mono text-[15px] font-semibold text-zinc-900">{value}</div>
        ) : (
          <div className="text-sm text-zinc-400">Saqlanmagan — yangi parol yarating</div>
        )}
      </div>
      {value && <CopyButton value={value} label={label} />}
    </div>
  );
}

/** Event a table row sends to open its student's card (see StudentRow). */
export const OPEN_STUDENT_EVENT = "zk:open-student";

/** Copies the parent's Telegram bot link for this student. */
function TelegramLinkButton({ studentId }: { studentId: string }) {
  const [note, setNote] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <div className="mt-3">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const r = await getBotLink(studentId);
            if (r.url) await writeClipboard(r.url);
            setNote(
              r.error ??
                (r.linked
                  ? `Nusxalandi. Ota-ona allaqachon ulangan (${r.linked} ta chat).`
                  : "Nusxalandi — ota-onaga yuboring. Hali hech kim ulanmagan."),
            );
          })
        }
        className="btn btn-outline w-full border-sky-200 text-sky-700 hover:border-sky-300 hover:bg-sky-50"
      >
        <Send size={16} /> {pending ? "..." : "Telegram bot havolasi (ota-ona uchun)"}
      </button>
      {note && <p className="mt-1.5 text-center text-sm text-zinc-500">{note}</p>}
    </div>
  );
}

export function StudentCard({ student }: { student: StudentInfo }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState(student.password);
  const [pending, startTransition] = useTransition();

  useEffect(() => setPassword(student.password), [student.password]);
  // A click anywhere on the student's row opens the card.
  useEffect(() => {
    const onOpen = (e: Event) => (e as CustomEvent<string>).detail === student.id && setOpen(true);
    window.addEventListener(OPEN_STUDENT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_STUDENT_EVENT, onOpen);
  }, [student.id]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function reset() {
    if (!confirm(`${student.full_name} paroli 1234 ga qaytarilsinmi?`)) return;
    startTransition(async () => {
      const r = await resetStudentPassword(student.id);
      setPassword(r.password);
    });
  }

  const details: [string, string][] = [
    ["Guruh", student.group],
    ...(student.status ? ([["Holati", student.status]] as [string, string][]) : []),
    ...(student.balance ? ([["To'lov balansi", student.balance]] as [string, string][]) : []),
    ["Telefon", student.phone],
    ["Ota-onasining telefoni", student.parent_phone],
    ["Yoshi", student.age],
    ["XP / Daraja", `${student.xp} XP · ${student.level}-daraja`],
    ["Darslar", student.lessons],
    ["Davomat", student.attendance],
    ["Seriya", student.streak],
    ["Oxirgi faollik", student.last_active],
    ["Qo'shilgan sana", student.created_at],
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="whitespace-nowrap text-left text-zinc-900 hover:text-primary-text hover:underline"
      >
        <span className="mr-2">{student.avatar}</span>
        {student.full_name}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex cursor-default items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="card animate-pop max-h-[90vh] w-full max-w-md overflow-y-auto p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-2xl">
                  {student.avatar}
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900">{student.full_name}</h2>
                  <p className="text-sm text-zinc-500">{student.group}</p>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm px-2" aria-label="Yopish">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              <CredentialRow label="Login" value={student.username} />
              <CredentialRow label="Parol" value={password} />
            </div>

            <div className="mt-3 flex gap-2">
              <CopyCredentialsButton className="flex-1" credentials={password ? { ...student, password } : null} />
              <button type="button" onClick={reset} disabled={pending} className="btn btn-outline" title="Parolni 1234 ga qaytarish">
                <KeyRound size={16} /> {pending ? "..." : "1234 ga qaytarish"}
              </button>
            </div>
            <TelegramLinkButton studentId={student.id} />

            <dl className="mt-5 divide-y divide-zinc-100 text-[15px]">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2">
                  <dt className="text-zinc-500">{label}</dt>
                  <dd className="text-right font-medium text-zinc-900">{value}</dd>
                </div>
              ))}
            </dl>

            {student.history && student.history.length > 0 && (
              <div className="mt-4">
                <h3 className="mb-2 text-sm font-semibold text-zinc-900">Tarix</h3>
                <ol className="space-y-1.5 border-l-2 border-zinc-200 pl-3 text-sm text-zinc-600">
                  {student.history.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
