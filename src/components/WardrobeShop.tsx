"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock, Sparkles, Zap } from "lucide-react";
import { Mascot } from "./Mascot";
import { Avatar } from "./Avatar";
import { buyItem, wearItem } from "@/app/(app)/wardrobe/actions";
import { ITEMS, SLOT_LABEL, frameClass, isWearable, nameClass, wallpaperOf, type Slot, type Wear, type WardrobeItem } from "@/lib/wardrobe-items";

const TABS: Slot[] = ["hat", "face", "neck", "body", "trick", "frame", "name", "bg"];

function readWallpaper() {
  try {
    return localStorage.getItem("wallpaper");
  } catch {
    return null;
  }
}

/** The wardrobe: tabs per slot, a card per item with buy / wear / take off. */
export function WardrobeShop({
  owned,
  wear,
  spendable,
  avatar,
  firstName,
}: {
  owned: string[];
  wear: Wear;
  spendable: number;
  avatar: string;
  firstName: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Slot>("hat");
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [wallpaper, setWallpaper] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => setWallpaper(readWallpaper()), []);

  async function run(id: string, fn: () => Promise<{ error?: string }>, ok: string) {
    setBusy(id);
    setNote(null);
    const r = await fn();
    setBusy(null);
    setConfirm(null);
    setNote(r.error ? { ok: false, text: r.error } : { ok: true, text: ok });
    if (!r.error) startTransition(() => router.refresh());
  }

  function applyWallpaper(item: WardrobeItem) {
    const id = wallpaperOf(item.id);
    document.documentElement.dataset.wallpaper = id;
    try {
      localStorage.setItem("wallpaper", id);
    } catch {}
    setWallpaper(id);
    setNote({ ok: true, text: `${item.name} foni qo'yildi ✨` });
  }

  const items = ITEMS.filter((i) => i.slot === tab);

  return (
    <div>
      {/* Tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((s) => {
          const have = ITEMS.filter((i) => i.slot === s && owned.includes(i.id)).length;
          return (
            <button
              key={s}
              type="button"
              onClick={() => {
                setTab(s);
                setConfirm(null);
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                tab === s ? "border-primary bg-primary text-white" : "border-zinc-200 bg-surface text-zinc-700 hover:border-primary/40"
              }`}
            >
              {SLOT_LABEL[s].title}
              {have > 0 && <span className={`ml-1.5 text-xs ${tab === s ? "text-white/80" : "text-zinc-400"}`}>{have}</span>}
            </button>
          );
        })}
      </div>

      <p className="mb-3 text-sm text-zinc-500">{SLOT_LABEL[tab].hint}</p>

      {note && (
        <div className={`mb-4 rounded-xl px-4 py-2.5 text-sm font-medium ${note.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
          {note.text}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => {
          const has = owned.includes(item.id);
          const on = item.slot === "bg" ? wallpaper === wallpaperOf(item.id) : isWearable(item.slot) ? wear[item.slot] === item.id : false;
          const enough = spendable >= item.price;
          const sample: Wear = isWearable(item.slot) ? { [item.slot]: item.id } : {};
          return (
            <div
              key={item.id}
              className={`card relative flex flex-col overflow-hidden transition ${on ? "ring-2 ring-primary" : ""} ${item.rare ? "border-amber-300" : ""}`}
            >
              {item.rare && (
                <span className="absolute right-2 top-2 z-10 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-amber-950">
                  Noyob
                </span>
              )}
              {/* Preview */}
              <div className="flex h-28 items-center justify-center bg-zinc-50 sm:h-32">
                {item.slot === "hat" || item.slot === "face" || item.slot === "neck" ? (
                  <Mascot pose="head" face="happy" wear={sample} interactive={false} className="w-20" />
                ) : item.slot === "body" ? (
                  <Mascot pose="sit" face="happy" wear={sample} interactive={false} className="w-24" />
                ) : item.slot === "trick" ? (
                  <span className="text-5xl">{item.emoji}</span>
                ) : item.slot === "frame" ? (
                  <span className={`flex h-16 w-16 items-center justify-center rounded-full bg-surface text-3xl ${frameClass(sample)}`}><Avatar value={avatar} /></span>
                ) : item.slot === "name" ? (
                  <span className={`px-2 text-center font-display text-2xl ${nameClass(sample)}`}>{firstName}</span>
                ) : (
                  <span data-wallpaper-preview={wallpaperOf(item.id)} className="zk-wp-preview block h-full w-full bg-page" />
                )}
              </div>

              <div className="flex flex-1 flex-col gap-2 p-3">
                <div className="flex min-h-[2.5rem] items-start gap-1.5 text-[14px] font-semibold leading-tight text-zinc-900">
                  <span>{item.emoji}</span>
                  <span className="line-clamp-2">{item.name}</span>
                </div>

                {!has ? (
                  confirm === item.id ? (
                    <div className="mt-auto flex gap-1.5">
                      <button
                        type="button"
                        disabled={busy === item.id}
                        onClick={() => run(item.id, () => buyItem(item.id), item.slot === "trick" ? `${item.emoji} Zuko «${item.name}»ni o'rgandi! Yuqorida bosib ko'ring 🎪` : item.slot === "bg" ? `${item.emoji} ${item.name} sizniki! «Fonga qo'yish»ni bosing` : `${item.emoji} ${item.name} sizniki! Zuko kiydi 🎉`)}
                        className="btn btn-primary btn-sm flex-1"
                      >
                        {busy === item.id ? "..." : "Ha, olaman"}
                      </button>
                      <button type="button" onClick={() => setConfirm(null)} className="btn btn-outline btn-sm">
                        Yo'q
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!enough}
                      onClick={() => setConfirm(item.id)}
                      className={`btn btn-sm mt-auto ${enough ? "btn-primary" : "btn-outline opacity-70"}`}
                    >
                      {enough ? (
                        <>
                          <Zap size={14} /> {item.price} XP
                        </>
                      ) : (
                        <>
                          <Lock size={13} /> yana {item.price - spendable} XP
                        </>
                      )}
                    </button>
                  )
                ) : item.slot === "trick" ? (
                  <span className="mt-auto rounded-lg bg-emerald-50 px-2 py-1.5 text-center text-sm font-semibold text-emerald-700">
                    <Check size={14} className="mr-1 inline" />O'rgatilgan · yuqorida bos
                  </span>
                ) : item.slot === "bg" ? (
                  <button type="button" disabled={on} onClick={() => applyWallpaper(item)} className={`btn btn-sm mt-auto ${on ? "btn-outline" : "btn-primary"}`}>
                    {on ? (
                      <>
                        <Check size={14} /> Qo'yilgan
                      </>
                    ) : (
                      "Fonga qo'yish"
                    )}
                  </button>
                ) : on ? (
                  <button
                    type="button"
                    disabled={busy === item.id}
                    onClick={() => run(item.id, () => wearItem(item.slot, null), "Yechildi")}
                    className="btn btn-outline btn-sm mt-auto"
                  >
                    <Check size={14} /> Kiyilgan · yechish
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy === item.id}
                    onClick={() => run(item.id, () => wearItem(item.slot, item.id), `${item.emoji} ${item.name} kiyildi`)}
                    className="btn btn-primary btn-sm mt-auto"
                  >
                    <Sparkles size={14} /> Kiyish
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
