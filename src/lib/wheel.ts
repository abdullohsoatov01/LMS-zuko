/**
 * The daily spin wheel («Baraban»). Pure data and maths, safe for client and server.
 * The server picks the prize (pickPrize) and tells the client which segment to stop on.
 *
 * Storage (achievements table, no SQL needed; getBadgeIds hides «sys:»):
 *   "sys:spin:YYYY-MM-DD"              — the free spin of that Tashkent day is used (PK makes it atomic)
 *   "sys:spinlog:<ms>-<rand>:<code>"   — one row per spin, for the history; code = m2 | x25 | i<itemId>
 */
import { ITEMS, RARITY, itemById, type Rarity, type WardrobeItem } from "./wardrobe-items";

export const SPIN_COST = 100;
export const FREE_PREFIX = "sys:spin:";
export const LOG_PREFIX = "sys:spinlog:";

export type Prize = { kind: "mice"; amount: number } | { kind: "xp"; amount: number } | { kind: "item"; itemId: string };

export type Segment = {
  emoji: string;
  label: string;
  color: string;
  text: string;
  /** Which prizes stop on this segment. */
  match: (p: Prize) => boolean;
};

const rarityIn = (p: Prize, list: Rarity[]) => p.kind === "item" && list.includes(itemById(p.itemId)?.rarity ?? "common");

/** Clockwise from the top. Colours alternate so neighbours never look alike. */
export const SEGMENTS: Segment[] = [
  { emoji: "🐭", label: "1", color: "#10b981", text: "#ffffff", match: (p) => p.kind === "mice" && p.amount === 1 },
  { emoji: "⚡", label: "10 XP", color: "#1d1b4b", text: "#ffd23f", match: (p) => p.kind === "xp" && p.amount === 10 },
  { emoji: "🎁", label: "Buyum", color: "#38bdf8", text: "#ffffff", match: (p) => rarityIn(p, ["common", "uncommon"]) },
  { emoji: "🐭", label: "2", color: "#10b981", text: "#ffffff", match: (p) => p.kind === "mice" && p.amount === 2 },
  { emoji: "⚡", label: "25 XP", color: "#1d1b4b", text: "#ffd23f", match: (p) => p.kind === "xp" && p.amount === 25 },
  { emoji: "💎", label: "Kamyob", color: "#a855f7", text: "#ffffff", match: (p) => rarityIn(p, ["rare", "epic"]) },
  { emoji: "🐭", label: "3", color: "#10b981", text: "#ffffff", match: (p) => p.kind === "mice" && p.amount === 3 },
  { emoji: "👑", label: "Afsona", color: "#ec4899", text: "#ffffff", match: (p) => rarityIn(p, ["legendary", "arcane"]) },
  { emoji: "⚡", label: "50 XP", color: "#1d1b4b", text: "#ffd23f", match: (p) => p.kind === "xp" && p.amount === 50 },
  { emoji: "✨", label: "???", color: "#f59e0b", text: "#ffffff", match: (p) => rarityIn(p, ["gold"]) },
];

export const segmentOf = (p: Prize) => Math.max(0, SEGMENTS.findIndex((s) => s.match(p)));

/** Chances in percent (sum 100). 10 XP is the usual prize (90%); the rarer, the smaller the chance. */
const MICE_W: [number, number][] = [
  [1, 1.5],
  [2, 0.7],
  [3, 0.3],
];
const XP_W: [number, number][] = [
  [10, 90],
  [25, 2.5],
  [50, 1],
];
export const RARITY_W: Record<Rarity, number> = {
  common: 1.8,
  uncommon: 1,
  rare: 0.6,
  epic: 0.3,
  legendary: 0.15,
  arcane: 0.1,
  gold: 0.05,
};

type Outcome = { w: number; make: () => Prize };

function outcomes(pool: WardrobeItem[]): Outcome[] {
  const list: Outcome[] = [
    ...MICE_W.map(([amount, w]) => ({ w, make: (): Prize => ({ kind: "mice", amount }) })),
    ...XP_W.map(([amount, w]) => ({ w, make: (): Prize => ({ kind: "xp", amount }) })),
  ];
  for (const r of Object.keys(RARITY_W) as Rarity[]) {
    const items = pool.filter((i) => i.rarity === r);
    // A rarity the student already owns completely drops out; the others share its chance.
    if (items.length) list.push({ w: RARITY_W[r], make: () => ({ kind: "item", itemId: items[Math.floor(Math.random() * items.length)].id }) });
  }
  return list;
}

/** The prize for one spin, from the items the student may still win. */
export function pickPrize(pool: WardrobeItem[]): Prize {
  const list = outcomes(pool);
  const total = list.reduce((s, o) => s + o.w, 0);
  let roll = Math.random() * total;
  for (const o of list) {
    roll -= o.w;
    if (roll < 0) return o.make();
  }
  return list[0].make();
}

/** Shown on the page: chance of each kind of prize for this student, in percent. */
export function prizeOdds(pool: WardrobeItem[]) {
  const list = outcomes(pool);
  const total = list.reduce((s, o) => s + o.w, 0);
  const pct = (w: number) => {
    const v = (w / total) * 100;
    return v >= 1 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100;
  };
  const rows = [
    ...XP_W.map(([amount, w]) => ({ label: `⚡ ${amount} XP`, pct: pct(w) })),
    ...MICE_W.map(([amount, w]) => ({ label: `🐭 ${amount} sichqon`, pct: pct(w) })),
  ].sort((a, b) => b.pct - a.pct);
  const rar = (Object.keys(RARITY_W) as Rarity[])
    .filter((r) => pool.some((i) => i.rarity === r))
    .map((r) => ({ rarity: r, pct: pct(RARITY_W[r]) }));
  return { rows, rarities: rar };
}

export function prizeCode(p: Prize) {
  return p.kind === "mice" ? `m${p.amount}` : p.kind === "xp" ? `x${p.amount}` : `i${p.itemId}`;
}

export function parsePrizeCode(code: string): Prize | null {
  const kind = code[0];
  const rest = code.slice(1);
  if (kind === "m" || kind === "x") {
    const amount = Number(rest);
    if (!Number.isFinite(amount) || amount <= 0) return null;
    return { kind: kind === "m" ? "mice" : "xp", amount };
  }
  if (kind === "i" && ITEMS.some((i) => i.id === rest)) return { kind: "item", itemId: rest };
  return null;
}

export type PrizeView = { emoji: string; title: string; rarity: Rarity | null; color: string | null };

export function describePrize(p: Prize): PrizeView {
  if (p.kind === "mice") return { emoji: "🐭", title: `${p.amount} ta sichqon`, rarity: null, color: null };
  if (p.kind === "xp") return { emoji: "⚡", title: `${p.amount} XP`, rarity: null, color: null };
  const item = itemById(p.itemId);
  const rarity = item?.rarity ?? "common";
  return { emoji: item?.emoji ?? "🎁", title: item?.name ?? "Buyum", rarity, color: RARITY[rarity].color };
}

/** Rarities worth confetti. */
export const isBigPrize = (p: Prize) => p.kind === "item" && ["epic", "legendary", "arcane", "gold"].includes(itemById(p.itemId)?.rarity ?? "");
