import { randomUUID } from "crypto";
import { db } from "./db";
import { MEDIA_BUCKET, ensureMediaBucket } from "./attachments";

/**
 * Saved AI conversations, ChatGPT-style: each chat is one JSON file in the private media bucket,
 * plus a small per-user index (titles and dates) for the history list. No table needed.
 *   ai-chats/<userId>/index.json
 *   ai-chats/<userId>/<chatId>.json
 */

export type ChatKind = "teacher" | "qorinvoy";
export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatMeta = { id: string; kind: ChatKind; title: string; updatedAt: string; count: number };

const MAX_CHATS = 100;
const MAX_TURNS = 80;
const MAX_CHARS = 8000;
const dir = (userId: string) => `ai-chats/${userId}`;

async function readJson<T>(path: string): Promise<T | null> {
  const { data } = await db().storage.from(MEDIA_BUCKET).download(path);
  if (!data) return null;
  try {
    return JSON.parse(await data.text()) as T;
  } catch {
    return null;
  }
}

async function writeJson(path: string, value: unknown) {
  await db().storage.from(MEDIA_BUCKET).upload(path, JSON.stringify(value), { upsert: true, contentType: "application/json" });
}

async function readIndex(userId: string) {
  return (await readJson<ChatMeta[]>(`${dir(userId)}/index.json`)) ?? [];
}

export async function listChats(userId: string, kind: ChatKind) {
  return (await readIndex(userId)).filter((c) => c.kind === kind).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

const isId = (id: string) => /^[0-9a-f-]{36}$/.test(id);

export async function loadChat(userId: string, id: string) {
  if (!isId(id)) return null;
  return readJson<{ id: string; kind: ChatKind; turns: ChatTurn[] }>(`${dir(userId)}/${id}.json`);
}

/** A short title from the first question, like ChatGPT's sidebar. */
function titleOf(turns: ChatTurn[]) {
  const first = turns.find((t) => t.role === "user")?.content.replace(/\s+/g, " ").trim() ?? "Yangi suhbat";
  return first.length > 60 ? first.slice(0, 57) + "…" : first;
}

/** Saves the whole conversation (creating it when `id` is null) and returns its id. */
export async function saveChat(userId: string, kind: ChatKind, id: string | null, rawTurns: ChatTurn[]) {
  const turns = rawTurns
    .filter((t) => (t.role === "user" || t.role === "assistant") && typeof t.content === "string" && t.content.trim())
    .slice(-MAX_TURNS)
    .map((t) => ({ role: t.role, content: t.content.slice(0, MAX_CHARS) }));
  if (turns.length === 0) return null;
  await ensureMediaBucket();
  const chatId = id && isId(id) ? id : randomUUID();
  await writeJson(`${dir(userId)}/${chatId}.json`, { id: chatId, kind, turns });

  const index = await readIndex(userId);
  const existing = index.find((c) => c.id === chatId);
  const meta: ChatMeta = { id: chatId, kind, title: existing?.title ?? titleOf(turns), updatedAt: new Date().toISOString(), count: turns.length };
  let next = [meta, ...index.filter((c) => c.id !== chatId)];
  // Oldest chats beyond the limit are dropped (their files too).
  const dropped = next.slice(MAX_CHATS);
  next = next.slice(0, MAX_CHATS);
  await writeJson(`${dir(userId)}/index.json`, next);
  if (dropped.length) await db().storage.from(MEDIA_BUCKET).remove(dropped.map((c) => `${dir(userId)}/${c.id}.json`));
  return meta;
}

export async function deleteChat(userId: string, id: string) {
  if (!isId(id)) return;
  const index = await readIndex(userId);
  await writeJson(`${dir(userId)}/index.json`, index.filter((c) => c.id !== id));
  await db().storage.from(MEDIA_BUCKET).remove([`${dir(userId)}/${id}.json`]);
}

export async function renameChat(userId: string, id: string, title: string) {
  const index = await readIndex(userId);
  const clean = title.replace(/\s+/g, " ").trim().slice(0, 80);
  if (!clean) return;
  await writeJson(`${dir(userId)}/index.json`, index.map((c) => (c.id === id ? { ...c, title: clean } : c)));
}
