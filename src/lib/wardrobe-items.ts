/**
 * Zuko's wardrobe: things a student buys with XP. Pure data, safe for client and server.
 * Buying never lowers users.xp (level, leaderboard); it adds to users.spent_xp.
 */

export type Slot = "hat" | "face" | "neck" | "frame" | "name" | "bg";

export type WardrobeItem = {
  id: string;
  slot: Slot;
  name: string;
  price: number;
  /** Shown on the card; for frames/names it's a sample, for wallpapers the preview id. */
  emoji: string;
  rare?: boolean;
};

export const SLOT_LABEL: Record<Slot, { title: string; hint: string }> = {
  hat: { title: "Bosh kiyim", hint: "Zukoning boshiga" },
  face: { title: "Ko'zoynak", hint: "Yuziga" },
  neck: { title: "Bo'yniga", hint: "Bant, sharf, zanjir" },
  frame: { title: "Avatar ramkasi", hint: "Reyting va menyuda" },
  name: { title: "Ism rangi", hint: "Reytingda hamma ko'radi" },
  bg: { title: "Noyob fonlar", hint: "Butun sayt foni" },
};

export const ITEMS: WardrobeItem[] = [
  { id: "hat-cap", slot: "hat", name: "Kepka", price: 60, emoji: "🧢" },
  { id: "hat-doppi", slot: "hat", name: "Do'ppi", price: 80, emoji: "🇺🇿" },
  { id: "hat-party", slot: "hat", name: "Bayram qalpoqchasi", price: 80, emoji: "🥳" },
  { id: "hat-headphones", slot: "hat", name: "Quloqchin", price: 120, emoji: "🎧" },
  { id: "hat-wizard", slot: "hat", name: "Sehrgar shlyapasi", price: 200, emoji: "🧙", rare: true },
  { id: "hat-crown", slot: "hat", name: "Qirol toji", price: 300, emoji: "👑", rare: true },

  { id: "face-sun", slot: "face", name: "Qora ko'zoynak", price: 70, emoji: "😎" },
  { id: "face-heart", slot: "face", name: "Yurakcha ko'zoynak", price: 90, emoji: "😍" },
  { id: "face-star", slot: "face", name: "Yulduz ko'zoynak", price: 120, emoji: "🤩" },
  { id: "face-cyber", slot: "face", name: "Kiber visor", price: 220, emoji: "🤖", rare: true },

  { id: "neck-bow", slot: "neck", name: "Bant", price: 50, emoji: "🎀" },
  { id: "neck-scarf", slot: "neck", name: "Sharf", price: 80, emoji: "🧣" },
  { id: "neck-medal", slot: "neck", name: "Oltin medal", price: 150, emoji: "🥇" },
  { id: "neck-chain", slot: "neck", name: "Oltin zanjir", price: 250, emoji: "⛓️", rare: true },

  { id: "frame-orange", slot: "frame", name: "Zuko apelsin", price: 40, emoji: "🟠" },
  { id: "frame-ice", slot: "frame", name: "Muz", price: 80, emoji: "🧊" },
  { id: "frame-neon", slot: "frame", name: "Neon", price: 120, emoji: "💚" },
  { id: "frame-fire", slot: "frame", name: "Olov", price: 160, emoji: "🔥" },
  { id: "frame-gold", slot: "frame", name: "Oltin", price: 220, emoji: "🏆", rare: true },
  { id: "frame-rainbow", slot: "frame", name: "Kamalak", price: 300, emoji: "🌈", rare: true },

  { id: "name-orange", slot: "name", name: "Apelsin", price: 40, emoji: "🟧" },
  { id: "name-ocean", slot: "name", name: "Okean", price: 80, emoji: "🌊" },
  { id: "name-neon", slot: "name", name: "Neon", price: 120, emoji: "⚡" },
  { id: "name-fire", slot: "name", name: "Olov", price: 160, emoji: "🔥" },
  { id: "name-gold", slot: "name", name: "Oltin", price: 220, emoji: "✨", rare: true },
  { id: "name-rainbow", slot: "name", name: "Kamalak", price: 300, emoji: "🌈", rare: true },

  { id: "bg-sakura", slot: "bg", name: "Sakura", price: 100, emoji: "🌸" },
  { id: "bg-aurora", slot: "bg", name: "Shimol yog'dusi", price: 150, emoji: "🌌" },
  { id: "bg-matrix", slot: "bg", name: "Matritsa", price: 150, emoji: "💻" },
  { id: "bg-pizza", slot: "bg", name: "Pitsa kuni", price: 120, emoji: "🍕" },
  { id: "bg-royal", slot: "bg", name: "Qirollik", price: 250, emoji: "👑", rare: true },
];

export const itemById = (id: string | null | undefined) => (id ? ITEMS.find((i) => i.id === id) : undefined);

/** What a student has on: one item per slot (ids). */
export type Wear = Partial<Record<Slot, string>>;

/** CSS classes for the equipped frame / name colour (see globals.css «Wardrobe»). */
export const frameClass = (wear?: Wear) => (wear?.frame ? `zk-frame zk-${wear.frame}` : "");
export const nameClass = (wear?: Wear) => (wear?.name ? `zk-name zk-${wear.name}` : "");

/** The wallpaper id an owned «bg-*» item sets on <html data-wallpaper>. */
export const wallpaperOf = (itemId: string) => itemId.replace(/^bg-/, "p-");
