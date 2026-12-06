"use client";

import { useEffect, useState } from "react";
import type { ShownAttachment } from "@/lib/attachments";
import { Markdown } from "./Markdown";
import { Mascot } from "./Mascot";
import { MediaView } from "./MediaView";

const KEY = "seen-announcement";

/**
 * The newest announcement greets the student once, in the middle of the screen. Seen ids are kept
 * in this browser, so it doesn't come back after «Tushunarli».
 */
export function AnnouncementPopup({
  id,
  title,
  text,
  attachments,
  date,
}: {
  id: string;
  title: string;
  text: string;
  attachments: ShownAttachment[];
  date: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) !== id) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, [id]);

  function close() {
    try {
      localStorage.setItem(KEY, id);
    } catch {}
    setOpen(false);
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="card animate-pop max-h-[90vh] w-full max-w-lg overflow-y-auto p-0 shadow-2xl"
      >
        <div className="hero flex items-center gap-3 rounded-none p-5">
          <Mascot pose="jump" face="wow" className="w-20 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">📢 Yangi e'lon · {date}</div>
            <h2 className="font-display text-xl font-bold leading-tight">{title}</h2>
          </div>
        </div>
        <div className="p-5">
          {text && <Markdown className="!text-[15px]">{text}</Markdown>}
          <MediaView items={attachments} />
          <button type="button" onClick={close} className="btn btn-primary btn-lg mt-5 w-full">
            Tushunarli ✓
          </button>
        </div>
      </div>
    </div>
  );
}
