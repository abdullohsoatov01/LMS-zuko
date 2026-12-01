"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock, Sparkles, Zap } from "lucide-react";
import { Mascot } from "./Mascot";
import { Avatar } from "./Avatar";
import { buyItem, wearItem } from "@/app/(app)/wardrobe/actions";
import { ITEMS, RARITY, SLOT_LABEL, frameClass, isWearable, nameClass, wallpaperOf, type Slot, type Wear, type WardrobeItem } from "@/lib/wardrobe-items";
import { carSvg, houseSvg } from "@/lib/scene-art";

const TABS: Slot[] = ["hat", "face", "neck", "body", "hand", "skin", "car", "house", "trick", "frame", "name", "bg"];
/** Short tab names with an icon: one glance, no reading. */
const TAB: Record<Slot, [string, string]> = {
  hat: ["🎩", "Bosh"],
  face: ["😎", "Ko'z"],
  neck: ["🎀", "Bo'yin"],
  body: ["👕", "Kiyim"],
  hand: ["🎸", "Qo'lda"],
  skin: ["🎨", "Teri"],
  car: ["🚗", "Mashina"],
  house: ["🏠", "Uy"],
  trick: ["🎪", "Qiliq"],
  frame: ["🖼️", "Ramka"],
  name: ["🌈", "Ism"],
  bg: ["🌌", "Fon"],
};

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
  const svgBox = (html: string) => <span className="block h-full w-full p-2 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: html }} />;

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
              title={SLOT_LABEL[s].title}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
                tab === s ? "border-primary bg-primary text-white" : "border-zinc-200 bg-surface text-zinc-700 hover:border-primary/40"
              }`}
            >
              <span className="text-base leading-none">{TAB[s][0]}</span>
              {TAB[s][1]}
              {have > 0 && <span className={`text-xs ${tab === s ? "text-white/80" : "text-zinc-400"}`}>{have}</span>}
            </button>
          );
        })}
      </div>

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
          const rar = RARITY[item.rarity];
          return (
            <div
              key={item.id}
              className={`card relative flex flex-col overflow-hidden transition ${on ? "ring-2 ring-primary" : ""} `}
              style={{ borderColor: rar.color + (item.rarity === "common" ? "55" : "aa"), boxShadow: item.rarity === "gold" || item.rarity === "arcane" ? `0 0 18px -4px ${rar.color}` : undefined }}
            >
              {on && (
                <span className="absolute left-2 top-2 z-10 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white">✓</span>
              )}
              {/* Preview */}
              <div className="flex h-28 items-center justify-center bg-zinc-50 sm:h-32">
                {item.slot === "hat" || item.slot === "face" || item.slot === "neck" ? (
                  <Mascot pose="head" face="happy" wear={sample} interactive={false} className="w-20" />
                ) : item.slot === "body" || item.slot === "skin" || item.slot === "hand" ? (
                  <Mascot pose="sit" face="happy" wear={sample} interactive={false} className={`w-24 ${item.wheelOnly && !has ? "brightness-0 opacity-30" : ""}`} />
                ) : item.slot === "car" ? (
                  svgBox(carSvg(item.id))
                ) : item.slot === "house" ? (
                  svgBox(houseSvg(item.id))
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
                <span className="-mt-1 self-start rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: rar.color }}>
                  {item.rarity === "gold" ? "✨ " : ""}
                  {rar.name}
                </span>

                {!has && item.wheelOnly ? (
                  <span className="mt-auto rounded-lg bg-amber-50 px-2 py-1.5 text-center text-sm font-semibold text-amber-700">🎡 Faqat g'ildirakdan</span>
                ) : !has ? (
                  confirm === item.id ? (
                    <div className="mt-auto flex gap-1.5">
                      <button
                        type="button"
                        disabled={busy === item.id}
                        onClick={() => run(item.id, () => buyItem(item.id), item.slot === "trick" ? `${item.emoji} Zuko o'rgandi! Yuqorida bosing 🎪` : item.slot === "bg" ? `${item.emoji} Sizniki! «Qo'yish»ni bosing` : `${item.emoji} Zuko kiydi 🎉`)}
                        className="btn btn-primary btn-sm flex-1"
                      >
                        {busy === item.id ? "..." : <><Check size={14} /> Olish</>}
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
                          <Lock size={13} /> {item.price} XP
                        </>
                      )}
                    </button>
                  )
                ) : item.slot === "trick" ? (
                  <span className="mt-auto rounded-lg bg-emerald-50 px-2 py-1.5 text-center text-sm font-semibold text-emerald-700">
                    <Check size={14} className="mr-1 inline" />Bor
                  </span>
                ) : item.slot === "bg" ? (
                  <button type="button" disabled={on} onClick={() => applyWallpaper(item)} className={`btn btn-sm mt-auto ${on ? "btn-outline" : "btn-primary"}`}>
                    {on ? (
                      <>
                        <Check size={14} /> Qo'yilgan
                      </>
                    ) : (
                      "Qo'yish"
                    )}
                  </button>
                ) : on ? (
                  <button
                    type="button"
                    disabled={busy === item.id}
                    onClick={() => run(item.id, () => wearItem(item.slot, null), "Yechildi")}
                    className="btn btn-outline btn-sm mt-auto"
                  >
                    Yechish
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy === item.id}
                    onClick={() => run(item.id, () => wearItem(item.slot, item.id), `${item.emoji} Kiyildi`)}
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
