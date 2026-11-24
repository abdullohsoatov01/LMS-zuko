import { NextResponse, type NextRequest } from "next/server";
import { childrenOfChat } from "@/lib/parent-info";
import { verifyWebAppData } from "@/lib/telegram";

/**
 * The Mini App asks which children belong to the Telegram user who opened it. The signed initData
 * proves who it is; in a private chat with the bot the user id is the chat id we linked.
 */
export async function POST(req: NextRequest) {
  const { initData } = ((await req.json().catch(() => ({}))) ?? {}) as { initData?: string };
  const userId = verifyWebAppData(initData ?? "");
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const children = await childrenOfChat(userId);
  return NextResponse.json({
    children: children
      .filter((c) => c.parent_token)
      .map((c) => ({ name: c.full_name, avatar: c.avatar, token: c.parent_token })),
  });
}
