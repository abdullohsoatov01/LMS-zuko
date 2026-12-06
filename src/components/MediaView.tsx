import type { ShownAttachment } from "@/lib/attachments";
import { stickerById } from "@/lib/chat-stickers";
import { Mascot } from "./Mascot";

/** Shows attachments: photos and videos inline, voice notes as a player, Zuko stickers big. */
export function MediaView({ items, compact = false }: { items: ShownAttachment[]; compact?: boolean }) {
  if (items.length === 0) return null;
  return (
    <div className={`space-y-2 ${compact ? "" : "mt-2"}`}>
      {items.map((a, i) => {
        if (a.kind === "sticker") {
          const s = a.sticker ? stickerById(a.sticker) : null;
          return s ? <Mascot key={i} pose={s.pose} face={s.face} className="w-32" /> : null;
        }
        if (!a.url) return <div key={i} className="text-xs italic opacity-70">Fayl topilmadi</div>;
        if (a.kind === "image")
          return (
            <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.url} alt="Rasm" loading="lazy" className="max-h-80 w-auto max-w-full rounded-xl object-contain" />
            </a>
          );
        if (a.kind === "video")
          return <video key={i} src={a.url} controls preload="metadata" className="max-h-80 w-full max-w-md rounded-xl bg-black" />;
        return <audio key={i} src={a.url} controls preload="metadata" className="w-64 max-w-full" />;
      })}
    </div>
  );
}
