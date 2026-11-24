/**
 * Zuko's wardrobe: things a student buys with XP. Pure data, safe for client and server.
 * Buying never lowers users.xp (level, leaderboard); it adds to users.spent_xp.
 */

export type Slot = "hat" | "face" | "neck" | "body" | "frame" | "name" | "bg" | "trick";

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
  neck: { title: "Bo'yniga", hint: "Bant, sharf, zanjir, galstuk" },
  body: { title: "Ust kiyim", hint: "Futbolka, xudi, chopon, plash..." },
  frame: { title: "Avatar ramkasi", hint: "Reyting va menyuda" },
  name: { title: "Ism rangi", hint: "Reytingda hamma ko'radi" },
  bg: { title: "Noyob fonlar", hint: "Butun sayt foni" },
  trick: { title: "Qiliqlar", hint: "Zukoga yangi harakatlar o'rgat — «Mening Zukom»da bosib ko'r" },
};

export const ITEMS: WardrobeItem[] = [
  { id: "hat-cap", slot: "hat", name: "Kepka", price: 60, emoji: "🧢" },
  { id: "hat-doppi", slot: "hat", name: "Do'ppi", price: 80, emoji: "🇺🇿" },
  { id: "hat-party", slot: "hat", name: "Bayram qalpoqchasi", price: 80, emoji: "🥳" },
  { id: "hat-headphones", slot: "hat", name: "Quloqchin", price: 120, emoji: "🎧" },
  { id: "hat-wizard", slot: "hat", name: "Sehrgar shlyapasi", price: 200, emoji: "🧙", rare: true },
  { id: "hat-crown", slot: "hat", name: "Qirol toji", price: 300, emoji: "👑", rare: true },
  { id: "hat-beanie", slot: "hat", name: "Qishki shapka", price: 70, emoji: "🧶" },
  { id: "hat-chef", slot: "hat", name: "Oshpaz qalpog'i", price: 90, emoji: "👨‍🍳" },
  { id: "hat-cowboy", slot: "hat", name: "Kovboy shlyapasi", price: 140, emoji: "🤠" },
  { id: "hat-santa", slot: "hat", name: "Qorbobo qalpog'i", price: 110, emoji: "🎅" },
  { id: "hat-grad", slot: "hat", name: "Bitiruvchi qalpog'i", price: 160, emoji: "🎓" },
  { id: "hat-horns", slot: "hat", name: "Shayton shoxlari", price: 130, emoji: "😈" },
  { id: "hat-halo", slot: "hat", name: "Farishta halqasi", price: 260, emoji: "😇", rare: true },

  { id: "face-sun", slot: "face", name: "Qora ko'zoynak", price: 70, emoji: "😎" },
  { id: "face-heart", slot: "face", name: "Yurakcha ko'zoynak", price: 90, emoji: "😍" },
  { id: "face-star", slot: "face", name: "Yulduz ko'zoynak", price: 120, emoji: "🤩" },
  { id: "face-cyber", slot: "face", name: "Kiber visor", price: 220, emoji: "🤖", rare: true },
  { id: "face-nerd", slot: "face", name: "Botanik ko'zoynagi", price: 60, emoji: "🤓" },
  { id: "face-3d", slot: "face", name: "3D ko'zoynak", price: 80, emoji: "🎬" },
  { id: "face-monocle", slot: "face", name: "Monokl", price: 150, emoji: "🧐" },
  { id: "face-pixel", slot: "face", name: "«Deal with it» ko'zoynagi", price: 250, emoji: "🕶️", rare: true },

  { id: "neck-bow", slot: "neck", name: "Bant", price: 50, emoji: "🎀" },
  { id: "neck-scarf", slot: "neck", name: "Sharf", price: 80, emoji: "🧣" },
  { id: "neck-medal", slot: "neck", name: "Oltin medal", price: 150, emoji: "🥇" },
  { id: "neck-chain", slot: "neck", name: "Oltin zanjir", price: 250, emoji: "⛓️", rare: true },
  { id: "neck-tie", slot: "neck", name: "Galstuk", price: 70, emoji: "👔" },
  { id: "neck-bandana", slot: "neck", name: "Bandana", price: 80, emoji: "🧣" },
  { id: "neck-flowers", slot: "neck", name: "Gulchambar", price: 110, emoji: "🌺" },

  { id: "body-tee", slot: "body", name: "Zuko futbolkasi", price: 80, emoji: "👕" },
  { id: "body-sport", slot: "body", name: "Sport forma", price: 120, emoji: "⚽" },
  { id: "body-hoodie", slot: "body", name: "Xudi", price: 150, emoji: "🧥" },
  { id: "body-chopon", slot: "body", name: "Chopon", price: 200, emoji: "🇺🇿" },
  { id: "body-tux", slot: "body", name: "Smoking", price: 260, emoji: "🤵", rare: true },
  { id: "body-astro", slot: "body", name: "Kosmonavt kostyumi", price: 320, emoji: "👨‍🚀", rare: true },
  { id: "body-cape", slot: "body", name: "Supermushuk plashi", price: 350, emoji: "🦸", rare: true },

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
  { id: "bg-synthwave", slot: "bg", name: "Retro quyosh", price: 180, emoji: "🌇" },
  { id: "bg-candy", slot: "bg", name: "Konfetlar", price: 120, emoji: "🍭" },
  { id: "bg-spacecats", slot: "bg", name: "Koinotdagi mushuklar", price: 200, emoji: "🚀" },
  { id: "bg-lava", slot: "bg", name: "Lava", price: 220, emoji: "🌋", rare: true },
  { id: "bg-diamond", slot: "bg", name: "Olmoslar", price: 350, emoji: "💎", rare: true },

  { id: "trick-laugh", slot: "trick", name: "Kulgu", price: 40, emoji: "😂" },
  { id: "trick-kiss", slot: "trick", name: "Havo o'pich", price: 50, emoji: "😘" },
  { id: "trick-spin", slot: "trick", name: "Aylanish", price: 60, emoji: "🌀" },
  { id: "trick-flip", slot: "trick", name: "Salto", price: 90, emoji: "🤸" },
  { id: "trick-flex", slot: "trick", name: "Mushak ko'rsatish", price: 100, emoji: "💪" },
  { id: "trick-dance", slot: "trick", name: "Musiqaga raqs", price: 150, emoji: "🕺", rare: true },
  { id: "trick-magic", slot: "trick", name: "G'oyib bo'lish", price: 180, emoji: "🪄", rare: true },
  { id: "trick-acro", slot: "trick", name: "Akrobat: qo'lda turish", price: 220, emoji: "🤹", rare: true },
];

export const itemById = (id: string | null | undefined) => (id ? ITEMS.find((i) => i.id === id) : undefined);

/** What a student has on: one item per slot (ids). Tricks and wallpapers are not «worn». */
export type Wear = Partial<Record<Exclude<Slot, "trick" | "bg">, string>>;
export const isWearable = (slot: Slot): slot is Exclude<Slot, "trick" | "bg"> => slot !== "trick" && slot !== "bg";
/** Slots that are put on (the rest are used: tricks played, wallpapers set per device). */
export const WEARABLE: Slot[] = ["hat", "face", "neck", "body", "frame", "name"];

/** CSS classes for the equipped frame / name colour (see globals.css «Wardrobe»). */
export const frameClass = (wear?: Wear) => (wear?.frame ? `zk-frame zk-${wear.frame}` : "");
export const nameClass = (wear?: Wear) => (wear?.name ? `zk-name zk-${wear.name}` : "");

/** The wallpaper id an owned «bg-*» item sets on <html data-wallpaper>. */
export const wallpaperOf = (itemId: string) => itemId.replace(/^bg-/, "p-");
