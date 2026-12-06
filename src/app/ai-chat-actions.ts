"use server";

import { requireUser } from "@/lib/auth";
import { deleteChat, listChats, loadChat, renameChat, saveChat, type ChatKind, type ChatMeta, type ChatTurn } from "@/lib/ai-chats";

/** The teacher's helper chats belong to teachers; Qorinvoy chats to anyone signed in. */
async function owner(kind: ChatKind) {
  const user = await requireUser();
  if (kind === "teacher" && user.role !== "teacher") throw new Error("Faqat ustozlar uchun.");
  return user.id;
}

export async function getChatList(kind: ChatKind): Promise<ChatMeta[]> {
  return listChats(await owner(kind), kind);
}

export async function openChat(kind: ChatKind, id: string): Promise<ChatTurn[] | null> {
  const chat = await loadChat(await owner(kind), String(id));
  return chat && chat.kind === kind ? chat.turns : null;
}

export async function storeChat(kind: ChatKind, id: string | null, turns: ChatTurn[]): Promise<ChatMeta | null> {
  return saveChat(await owner(kind), kind, id ? String(id) : null, Array.isArray(turns) ? turns : []);
}

export async function removeChat(kind: ChatKind, id: string) {
  await deleteChat(await owner(kind), String(id));
}

export async function retitleChat(kind: ChatKind, id: string, title: string) {
  await renameChat(await owner(kind), String(id), String(title));
}
