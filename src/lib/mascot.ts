import { HAND_ITEMS } from "./hand-items";
// Zuko the cat, drawn as SVG strings so the same art works in server and client components.
// Poses: "lie" (relaxed, proud: the default), "sit" (waving hello), "jump" (celebrating),
// "dance" (swaying with paws up), "head" (icon).
// Parts carry zk-* classes; the animations live in globals.css and only run when `animate` is on.

export type MascotPose = "lie" | "sit" | "jump" | "dance" | "head";
export type MascotFace = "proud" | "happy" | "kind" | "think" | "wow" | "cool" | "sleep" | "love";

const O = "#ff6a13"; // orange fur
const I = "#1d1b4b"; // indigo outline
const C = "#fff5eb"; // cream belly and paws
const W = "#ffffff";
const S = "#d9530a"; // stripes
const P = "#ffc2a1"; // inner ears, cheeks
const G = "#ffd23f"; // gold sparkle
const R = "#f43f5e"; // hearts

const line = `stroke="${I}" stroke-width="3" stroke-linejoin="round"`;

// Face parts in head-local coordinates: lenses are centered at (52,78) and (82,74).
const SMUG = `<path d="M57 101 q11 10 24 -4" fill="none" stroke="${I}" stroke-width="3.2" stroke-linecap="round"/><path d="M81 97 l3 -2" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`;
const PROUD_BROWS = `<path d="M38 57 q11 -7 24 -2 M70 53 q11 -6 22 1" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>`;
const halfLid = (x: number, y: number) =>
  `<circle cx="${x + 1}" cy="${y + 3}" r="5.5" fill="${I}"/><circle cx="${x + 3}" cy="${y + 1.5}" r="1.8" fill="${W}"/>` +
  `<path d="M${x - 11} ${y - 1} q11 -3 22 0" fill="none" stroke="${I}" stroke-width="3.5" stroke-linecap="round"/>`;
const heart = (x: number, y: number, s: number, fill = R) =>
  `<path d="M${x} ${y + 3 * s} c${-6 * s} ${-4 * s} ${-9 * s} ${-8 * s} ${-5 * s} ${-11 * s} c${2 * s} ${-2 * s} ${4 * s} ${-1 * s} ${5 * s} ${1 * s} c${1 * s} ${-2 * s} ${3 * s} ${-3 * s} ${5 * s} ${-1 * s} c${4 * s} ${3 * s} ${1 * s} ${7 * s} ${-5 * s} ${11 * s}z" fill="${fill}"/>`;

type Face = { eyes: string; mouth: string; brows?: string; shades?: boolean };

const FACES: Record<MascotFace, Face> = {
  proud: { eyes: halfLid(52, 78) + halfLid(82, 74), mouth: SMUG, brows: PROUD_BROWS },
  happy: {
    eyes: `<path d="M44 81 q8 -10 16 0 M74 77 q8 -10 16 0" fill="none" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/>`,
    mouth: `<path d="M57 98 q12 15 24 0 z" fill="${I}"/><path d="M63 104 q5 4 11 0 q-5 5 -11 0z" fill="${P}"/>`,
  },
  kind: {
    eyes: `<path d="M45 78 q7 6 14 0 M75 74 q7 6 14 0" fill="none" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/>`,
    mouth: `<path d="M68 100 q-5 5 -9 1 M68 100 q5 5 9 1" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`,
  },
  think: {
    eyes: `<circle cx="56" cy="73" r="5.5" fill="${I}"/><circle cx="86" cy="69" r="5.5" fill="${I}"/><circle cx="58" cy="71" r="1.8" fill="${W}"/><circle cx="88" cy="67" r="1.8" fill="${W}"/>`,
    mouth: `<path d="M63 103 q6 -3 12 1" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`,
    brows: `<path d="M38 59 q11 -3 24 0 M70 51 q11 -7 22 -1" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>`,
  },
  wow: {
    eyes: `<circle cx="52" cy="78" r="8" fill="${I}"/><circle cx="82" cy="74" r="8" fill="${I}"/><circle cx="55" cy="75" r="2.6" fill="${W}"/><circle cx="85" cy="71" r="2.6" fill="${W}"/>`,
    mouth: `<ellipse cx="69" cy="104" rx="5" ry="6" fill="${I}"/>`,
    brows: `<path d="M38 54 q11 -6 24 -2 M70 50 q11 -5 22 1" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>`,
  },
  cool: { shades: true, eyes: "", mouth: SMUG, brows: PROUD_BROWS },
  sleep: {
    eyes: `<path d="M44 77 q8 6 16 0 M74 73 q8 6 16 0" fill="none" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/>`,
    mouth: `<ellipse cx="69" cy="103" rx="3.5" ry="2.5" fill="${I}"/>`,
  },
  love: {
    eyes: heart(52, 80, 1.1) + heart(82, 76, 1.1),
    mouth: `<path d="M57 98 q12 13 24 0 z" fill="${I}"/><path d="M63 104 q5 4 11 0 q-5 5 -11 0z" fill="${P}"/>`,
  },
};

// Little effects drawn next to the head (svg coordinates of the lying pose).
const EXTRAS: Partial<Record<MascotFace, string>> = {
  think: `<g class="zk-twinkle"><circle cx="128" cy="40" r="5" fill="${C}" stroke="${I}" stroke-width="2"/><circle cx="142" cy="24" r="10" fill="${C}" stroke="${I}" stroke-width="2"/><text x="142" y="29" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="13" fill="${I}">?</text></g>`,
  wow: `<g class="zk-twinkle"><path d="M128 26 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="${O}"/></g><g class="zk-twinkle zk-delay"><path d="M12 30 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="${O}"/></g>`,
  happy: `<g class="zk-twinkle"><path d="M126 34 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill="${O}"/></g>`,
  cool: `<g class="zk-twinkle"><path d="M126 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="${G}"/></g>`,
  proud: `<g class="zk-twinkle"><path d="M124 40 q4 -6 8 0 M134 30 q4 -6 8 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/></g>`,
  sleep: `<g font-family="sans-serif" font-weight="800" fill="${I}"><text class="zk-zzz" x="122" y="44" font-size="14">z</text><text class="zk-zzz zk-delay" x="132" y="30" font-size="18">z</text><text class="zk-zzz zk-delay2" x="144" y="14" font-size="22">Z</text></g>`,
  love: `<g class="zk-float-up">${heart(130, 36, 1.2)}</g><g class="zk-float-up zk-delay">${heart(146, 26, 0.9)}</g><g class="zk-float-up zk-delay2">${heart(18, 34, 0.9)}</g>`,
};

const DOPPI = `<path d="M36 50 L42 24 Q66 15 90 21 L97 45 Q66 37 36 50 Z" fill="${I}"/><path d="M36 50 Q66 37 97 45" fill="none" stroke="${C}" stroke-width="3"/><path d="M50 38 q5 -9 11 -2 q-2 7 -11 2z M74 34 q5 -9 11 -2 q-2 7 -11 2z M62 27 q4 -7 9 -1 q-2 5 -9 1z" fill="${W}"/>`;

/** Things bought in the wardrobe, drawn in head-local coordinates (head center 66,80; lenses at 52,78 and 82,74). */
export type MascotWear = {
  hat?: string;
  face?: string;
  neck?: string;
  /** Clothes on the body (shirt, robe, suit, cape). */
  body?: string;
  /** Pet: 0..12 — how well fed (belly grows). */
  fat?: number;
  /** Pet: 0..4 — gym stage (thicker arms, biceps, abs, a sweatband at the top). */
  muscle?: number;
  /** Held in the raised paw (hand-items.ts). */
  hand?: string;
  /** Fur colour (SKINS). */
  skin?: string;
};

/** Belly scale for the fat level, around (cx, cy). */
const bellyT = (wear: MascotWear, cx: number, cy: number, kx: number, ky: number) => {
  const f = Math.max(0, Math.min(12, wear.fat ?? 0));
  return f ? ` transform="translate(${cx} ${cy}) scale(${(1 + f * kx).toFixed(3)} ${(1 + f * ky).toFixed(3)}) translate(${-cx} ${-cy})"` : "";
};
/** A bulging biceps on an arm. */
const biceps = (x: number, y: number, rot: number, m: number) =>
  m > 0 ? `<ellipse cx="${x}" cy="${y}" rx="${9 + m * 4.2}" ry="${6 + m * 3}" fill="${O}" ${line} transform="rotate(${rot} ${x} ${y})"/><path d="M${x - 4 - m} ${y - 1} q${4 + m} -${3 + m} ${8 + 2 * m} 0" fill="none" stroke="${S}" stroke-width="2.5" stroke-linecap="round" transform="rotate(${rot} ${x} ${y})"/>` : "";
/** Abs on the cream belly (hidden under fat): 4-pack at stage 2, 6-pack from stage 3. */
const abs = (x: number, y: number, wear: MascotWear) => {
  const m = wear.muscle ?? 0;
  if (m < 2 || (wear.fat ?? 0) > 4) return "";
  const rows = m >= 3 ? [0, 1, 2] : [1, 2];
  return rows.map((r) => [-1, 1].map((c) => `<rect x="${x + c * 9 - 7}" y="${y + r * 14 - 20}" width="14" height="11" rx="5" fill="none" stroke="${P}" stroke-width="3"/>`).join("")).join("");
};
/** Chest (stage 3+), on the upper cream belly. */
const pecs = (x: number, y: number, wear: MascotWear) =>
  (wear.muscle ?? 0) >= 3 && (wear.fat ?? 0) <= 6
    ? `<path d="M${x - 24} ${y} q12 11 23 1 M${x + 1} ${y + 1} q11 10 23 -1" fill="none" stroke="${P}" stroke-width="3.5" stroke-linecap="round"/>`
    : "";
/** Shoulder caps (stage 3+) where the arms meet the body. */
const delts = (wear: MascotWear, pts: [number, number][]) =>
  (wear.muscle ?? 0) >= 3 && !wear.body ? pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${10 + (wear.muscle ?? 0) * 2.5}" fill="${O}" ${line}/>`).join("") : "";
/** Champion belt (stage 4), only when no clothes cover the belly. */
const belt = (wear: MascotWear, x: number, y: number, w: number) =>
  (wear.muscle ?? 0) >= 4 && !wear.body
    ? `<rect x="${x - w / 2}" y="${y}" width="${w}" height="13" rx="4" fill="#facc15" ${line}/><ellipse cx="${x}" cy="${y + 6.5}" rx="15" ry="11" fill="#fde047" ${line}/>${star(x, y + 6.5, 7, "#f59e0b")}`
    : "";
/** The held item, drawn before the arm so the paw closes over its handle. */
const held = (wear: MascotWear, x: number, y: number, rot = 0, k = 1.15) =>
  wear.hand && HAND_ITEMS[wear.hand] ? `<g transform="translate(${x} ${y}) rotate(${rot + (RAISE_TILT[wear.hand] ?? 0)}) scale(${k})">${HAND_ITEMS[wear.hand]}</g>` : "";
/** Extra tilt for raised items: blades and wands point up and out, a flag stands straight. */
const RAISE_TILT: Record<string, number> = { "hand-sword": -14, "hand-wand": -16, "hand-pencil": -18, "hand-flag": 6, "hand-torch": 4, "hand-umbrella": 8 };
/**
 * How each held item is really held in the upright poses: where the item goes (grip at x,y, rotated, scaled;
 * kx < 0 mirrors it) and which item-local points the left/right paws grab. A missing paw rests on the belly.
 * Items not listed are raised in the waving paw.
 */
type Grip = { x: number; y: number; rot: number; k: number; mirror?: boolean; l?: [number, number]; r?: [number, number] };
const GRIPS: Record<string, Grip> = {
  // Across the body: body at the right hip, neck up-left; left paw on the frets, right paw strums.
  "hand-guitar": { x: 116, y: 174, rot: -52, k: 1.55, l: [0, -48], r: [0, 17] },
  // Rifles: two paws, stock at the right shoulder, barrel up-left.
  "hand-ak": { x: 108, y: 160, rot: 8, k: 1.25, mirror: true, r: [0, 0], l: [30, -24] },
  "hand-water-gun": { x: 108, y: 164, rot: 8, k: 1.35, mirror: true, r: [0, 0], l: [22, -23] },
  "hand-blaster": { x: 108, y: 164, rot: 8, k: 1.35, mirror: true, r: [0, 0], l: [18, -25] },
  // Lightsaber in a two-handed guard.
  "hand-laser": { x: 96, y: 170, rot: -30, k: 1.35, l: [0, -4], r: [0, 12] },
  // Near the mouth.
  "hand-mic": { x: 72, y: 158, rot: 28, k: 0.95, l: [0, 0] },
  "hand-icecream": { x: 80, y: 150, rot: 20, k: 0.9, l: [0, 0] },
  "hand-pizza": { x: 90, y: 112, rot: -150, k: 0.8, l: [0, -62] },
  // In front of the belly with both paws.
  "hand-laptop": { x: 100, y: 204, rot: 0, k: 1.25, l: [-30, -2], r: [30, -2] },
  "hand-book": { x: 100, y: 200, rot: 0, k: 1.15, l: [-28, -30], r: [26, -30] },
  "hand-phone": { x: 100, y: 180, rot: 0, k: 0.85, l: [-15, -6], r: [15, -6] },
  "hand-trophy": { x: 100, y: 202, rot: 0, k: 1.1, l: [-30, -48], r: [30, -48] },
  // Balloon on a string from a lowered paw.
  "hand-balloon": { x: 36, y: 168, rot: -6, k: 1.15, l: [0, 0] },
  // Tools over the right shoulder.
  "hand-axe": { x: 136, y: 172, rot: 28, k: 1.15, r: [0, 0] },
  "hand-hammer": { x: 136, y: 172, rot: 28, k: 1.15, r: [0, 0] },
};
const gripPoint = (g: Grip, [x, y]: [number, number]): [number, number] => {
  const a = (g.rot * Math.PI) / 180;
  const X = (g.mirror ? -g.k : g.k) * x;
  const Y = g.k * y;
  return [g.x + X * Math.cos(a) - Y * Math.sin(a), g.y + X * Math.sin(a) + Y * Math.cos(a)];
};
/** Both upright arms for an item held in a real grip, or null for the default raised paw. */
function gripArms(wear: MascotWear, m: number) {
  const g = wear.hand ? GRIPS[wear.hand] : undefined;
  if (!g || !HAND_ITEMS[wear.hand!]) return null;
  const item = `<g transform="translate(${g.x} ${g.y}) rotate(${g.rot}) scale(${g.mirror ? -g.k : g.k} ${g.k})">${HAND_ITEMS[wear.hand!]}</g>`;
  const arm = (sx: number, sy: number, p: [number, number] | undefined, rest: [number, number, number, number]) => {
    const side = sx < 100 ? -1 : 1;
    const [px, py] = p ? gripPoint(g, p) : [rest[2], rest[3]];
    const [cx, cy] = p ? [(sx + px) / 2 + side * 16, (sy + py) / 2 + 14] : [rest[0], rest[1]];
    const d = `M${sx} ${sy} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
    return limb(d, +px.toFixed(1), +py.toFixed(1), 0, m * 3) + sleeve(wear, d, m * 3) + biceps((2 * sx + px) / 3, (2 * sy + py) / 3 + 4, side * 60, m);
  };
  return item + arm(54, 146, g.l, [40, 176, 72, 176]) + arm(146, 146, g.r, [160, 176, 128, 176]);
}
const SWEATBAND =`<path d="M24 62 Q62 38 108 50 L110 60 Q62 48 26 72 Z" fill="#ef4444" ${line}/><path d="M40 58 l4 8 M60 50 l3 9 M80 49 l2 9 M98 52 l1 9" stroke="${W}" stroke-width="2.5" opacity=".8"/>`;

const star = (x: number, y: number, r: number, fill: string) => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return `<polygon points="${p}" fill="${fill}" stroke="${I}" stroke-width="2.5" stroke-linejoin="round"/>`;
};

const HATS: Record<string, string> = {
  "hat-doppi": DOPPI,
  "hat-cap": `<path d="M30 54 Q30 18 66 16 Q100 18 100 50 Z" fill="#2563eb" ${line}/><path d="M66 16 v36" stroke="#1e40af" stroke-width="3"/><circle cx="66" cy="17" r="4" fill="#1e40af"/>
    <path d="M94 48 q28 -6 40 6 q-20 10 -42 2 z" fill="#1d4ed8" ${line}/><text x="52" y="44" font-family="Arial Black,sans-serif" font-size="15" fill="${W}">Z</text>`,
  "hat-party": `<path d="M48 44 L70 -8 L90 40 Z" fill="#a855f7" ${line}/><path d="M56 26 L82 22 M62 12 L77 10" stroke="${G}" stroke-width="5"/><circle cx="70" cy="-10" r="7" fill="${G}" stroke="${I}" stroke-width="2.5"/>`,
  "hat-headphones": `<path d="M18 80 Q16 18 66 16 Q116 18 114 76" fill="none" stroke="${I}" stroke-width="9"/><path d="M18 80 Q16 18 66 16 Q116 18 114 76" fill="none" stroke="#ef4444" stroke-width="4"/>
    <rect x="6" y="64" width="22" height="36" rx="9" fill="#ef4444" ${line}/><rect x="104" y="58" width="22" height="36" rx="9" fill="#ef4444" ${line}/>`,
  "hat-wizard": `<path d="M30 46 Q66 34 104 42 L76 -26 Q72 -30 68 -24 Z" fill="#4c1d95" ${line}/><ellipse cx="66" cy="44" rx="44" ry="9" fill="#5b21b6" ${line}/>
    ${star(66, 4, 9, G)}<circle cx="80" cy="22" r="3" fill="${G}"/><circle cx="56" cy="26" r="2.5" fill="${G}"/>`,
  "hat-crown": `<path d="M38 46 L32 10 L50 26 L66 0 L82 26 L100 10 L94 46 Z" fill="${G}" ${line}/><path d="M38 46 h56" stroke="#d97706" stroke-width="5"/>
    <circle cx="50" cy="36" r="4.5" fill="#ef4444"/><circle cx="66" cy="34" r="5" fill="#3b82f6"/><circle cx="82" cy="36" r="4.5" fill="#22c55e"/><circle cx="66" cy="0" r="4" fill="#ef4444" stroke="${I}" stroke-width="2"/>`,
  "hat-beanie": `<path d="M20 62 Q20 14 66 12 Q112 14 112 58 Z" fill="#0ea5e9" ${line}/><path d="M18 60 Q66 36 114 54 L114 68 Q66 50 18 74 Z" fill="#0369a1" ${line}/>
    <path d="M30 56 v-10 M44 50 v-12 M58 46 v-12 M72 44 v-12 M86 44 v-12 M100 46 v-10" stroke="#38bdf8" stroke-width="3"/><circle cx="66" cy="8" r="10" fill="${W}" ${line}/>`,
  "hat-chef": `<circle cx="42" cy="24" r="15" fill="${W}" ${line}/><circle cx="90" cy="22" r="15" fill="${W}" ${line}/><circle cx="66" cy="12" r="19" fill="${W}" ${line}/>
    <path d="M34 52 Q66 42 98 48 L98 30 Q66 24 34 34 Z" fill="${W}" ${line}/>`,
  "hat-cowboy": `<path d="M38 46 Q34 6 66 10 Q98 6 94 46 Z" fill="#a16207" ${line}/><path d="M40 36 Q66 28 92 34 L93 42 Q66 36 40 44 Z" fill="#422006"/>
    <path d="M6 46 Q66 26 126 40 Q120 56 66 54 Q14 58 6 46 Z" fill="#ca8a04" ${line}/>${star(66, 24, 6, G)}`,
  "hat-santa": `<path d="M24 56 Q34 4 86 8 Q114 18 120 52 L108 50 Q100 26 84 22 Q90 40 104 56 Z" fill="#dc2626" ${line}/>
    <path d="M18 54 Q66 34 110 50 L112 64 Q66 48 20 70 Z" fill="${W}" ${line}/><circle cx="114" cy="52" r="10" fill="${W}" ${line}/>`,
  "hat-halo": `<ellipse cx="66" cy="4" rx="32" ry="9" fill="none" stroke="#fde047" stroke-width="10" opacity=".5"/><ellipse cx="66" cy="4" rx="32" ry="9" fill="none" stroke="${G}" stroke-width="5"/>`,
  "hat-horns": `<path d="M36 46 Q18 30 26 6 Q34 26 52 36 Z" fill="#dc2626" ${line}/><path d="M92 40 Q110 22 104 0 Q96 20 80 32 Z" fill="#dc2626" ${line}/>`,
  "hat-grad": `<path d="M36 52 Q66 40 96 48 L96 34 Q66 26 36 38 Z" fill="${I}"/><path d="M66 6 L124 24 L66 42 L8 24 Z" fill="${I}" stroke="#334155" stroke-width="2"/>
    <circle cx="66" cy="24" r="4" fill="${G}"/><path d="M66 24 Q100 30 108 56" fill="none" stroke="${G}" stroke-width="3"/><path d="M104 56 l4 14 l4 -14 z" fill="${G}"/>`,
};

const heartAt = (x: number, y: number, s: number, fill: string) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 10 C-16 -2 -14 -16 -4 -16 C0 -16 0 -12 0 -11 C0 -12 0 -16 4 -16 C14 -16 16 -2 0 10z" fill="${fill}" stroke="${I}" stroke-width="${3 / s}"/>`;

const GLASSES: Record<string, string> = {
  "face-sun": `<circle cx="52" cy="78" r="15" fill="${I}"/><circle cx="82" cy="74" r="15" fill="${I}"/><path d="M66 76 l2 -2" stroke="${I}" stroke-width="4"/>
    <path d="M44 72 l8 -6 M74 68 l8 -6" stroke="${W}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
  "face-heart": `${heartAt(52, 82, 1.35, "#f43f5e")}${heartAt(82, 78, 1.35, "#f43f5e")}<path d="M74 72 l-6 0" stroke="${I}" stroke-width="4"/>`,
  "face-star": `${star(52, 78, 18, G)}${star(82, 74, 18, G)}`,
  "face-cyber": `<path d="M30 70 L104 60 Q108 72 104 84 L32 92 Q28 82 30 70 Z" fill="#22d3ee" fill-opacity=".85" ${line}/>
    <path d="M36 80 L100 72" stroke="${W}" stroke-width="3" opacity=".8"/><circle cx="52" cy="80" r="3" fill="#0f172a"/><circle cx="82" cy="76" r="3" fill="#0f172a"/>`,
  "face-pixel": `<g fill="#0f0f0f"><rect x="24" y="66" width="84" height="7"/><rect x="34" y="73" width="28" height="7"/><rect x="72" y="73" width="28" height="7"/><rect x="38" y="80" width="20" height="7"/><rect x="76" y="80" width="20" height="7"/></g>
    <g fill="${W}"><rect x="38" y="73" width="6" height="6"/><rect x="76" y="73" width="6" height="6"/></g>`,
  "face-monocle": `<circle cx="82" cy="74" r="17" fill="${W}" fill-opacity=".25" stroke="${G}" stroke-width="5"/><path d="M98 80 Q110 110 96 132" fill="none" stroke="${G}" stroke-width="2.5" stroke-dasharray="4 3"/>`,
  "face-3d": `<rect x="32" y="64" width="40" height="28" rx="4" fill="#ef4444" fill-opacity=".85" stroke="${W}" stroke-width="5"/><rect x="66" y="60" width="40" height="28" rx="4" fill="#22d3ee" fill-opacity=".85" stroke="${W}" stroke-width="5"/>`,
  "face-nerd": `<rect x="34" y="62" width="34" height="30" rx="5" fill="${W}" fill-opacity=".3" stroke="${I}" stroke-width="7"/><rect x="66" y="58" width="34" height="30" rx="5" fill="${W}" fill-opacity=".3" stroke="${I}" stroke-width="7"/>
    <rect x="62" y="68" width="10" height="10" fill="${W}" stroke="${I}" stroke-width="2"/>`,
};

const FLOWERS = [[30, 112], [42, 122], [56, 128], [70, 129], [84, 124], [98, 114]]
  .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="8" fill="${["#f43f5e", "#fde047", "#a855f7", "#22c55e", "#f97316", "#38bdf8"][i]}" ${line}/><circle cx="${x}" cy="${y}" r="2.5" fill="${W}"/>`)
  .join("");

/** Clothes on the body, fitted to the belly ellipse (cx, cy, rx, ry): drawn over the belly, under the arms. */
function shirt(id: string | undefined, cx: number, cy: number, rx: number, ry: number) {
  if (!id) return "";
  if (id === "body-cape") {
    // The cape itself is behind the body; on the chest, the hero emblem.
    return `<path d="M${cx - 18} ${cy - ry * 0.42} l18 -14 l18 14 l-18 20 z" fill="${G}" ${line}/><text x="${cx}" y="${cy - ry * 0.3}" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="15" fill="#dc2626">Z</text>`;
  }
  const half = (x: number) => ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  const vline = (x: number, color: string, w: number) =>
    `<path d="M${x.toFixed(1)} ${(cy - half(x) + 3).toFixed(1)} V${(cy + half(x) - 3).toFixed(1)}" stroke="${color}" stroke-width="${w}"/>`;
  const base = (fill: string) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${line}/>`;
  const collar = (color: string) =>
    `<path d="M${cx - 18} ${cy - ry + 6} Q${cx} ${cy - ry + 22} ${cx + 18} ${cy - ry + 6}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
  const big = (text: string, fill: string, k: number) =>
    `<text x="${cx}" y="${cy + ry * 0.22}" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="${(ry * k).toFixed(0)}" fill="${fill}" stroke="${I}" stroke-width="2" paint-order="stroke">${text}</text>`;
  switch (id) {
    case "body-tee":
      return base(W) + collar(O) + big("Z", O, 0.7);
    case "body-hoodie":
      return (
        base("#7c3aed") +
        `<path d="M${cx - 30} ${cy - ry + 8} Q${cx} ${cy - ry + 34} ${cx + 30} ${cy - ry + 8}" fill="none" stroke="#5b21b6" stroke-width="9" stroke-linecap="round"/>` +
        `<path d="M${cx - 6} ${cy - ry + 22} v22 M${cx + 6} ${cy - ry + 22} v22" stroke="${W}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M${cx - 26} ${cy + ry * 0.2} h52 l6 ${(ry * 0.38).toFixed(1)} h-64 z" fill="#6d28d9" stroke="${I}" stroke-width="2.5"/>`
      );
    case "body-sport":
      return base("#2563eb") + vline(cx - rx * 0.55, W, 5) + vline(cx + rx * 0.55, W, 5) + collar(W) + big("10", W, 0.6);
    case "body-tux":
      return (
        base("#111827") +
        `<path d="M${cx - 20} ${cy - ry + 4} L${cx} ${cy + ry * 0.5} L${cx + 20} ${cy - ry + 4} Z" fill="${W}"/>` +
        `<path d="M${cx - 12} ${cy - ry + 12} l12 6 l12 -6 v12 l-12 -6 l-12 6 z" fill="#111827"/>` +
        `<circle cx="${cx}" cy="${cy - ry * 0.2}" r="2.5" fill="${I}"/><circle cx="${cx}" cy="${cy + ry * 0.1}" r="2.5" fill="${I}"/>` +
        `<path d="M${cx - 20} ${cy - ry + 4} L${cx - 34} ${cy + ry * 0.4} M${cx + 20} ${cy - ry + 4} L${cx + 34} ${cy + ry * 0.4}" stroke="#374151" stroke-width="3"/>`
      );
    case "body-chopon": {
      const colors = ["#16a34a", "#dc2626", "#fde047", "#2563eb"];
      const stripes = Array.from({ length: 9 }, (_, i) => vline(cx - rx + (rx * 2 * (i + 1)) / 10, colors[i % 4], 5)).join("");
      return (
        base("#1e3a8a") +
        stripes +
        `<path d="M${cx} ${cy - ry} V${cy + ry}" stroke="${I}" stroke-width="4"/><path d="M${cx - 4} ${cy - ry + 3} V${cy + ry - 3} M${cx + 4} ${cy - ry + 3} V${cy + ry - 3}" stroke="${G}" stroke-width="2.5"/>`
      );
    }
    case "body-astro":
      return (
        base("#f1f5f9") +
        collar("#94a3b8") +
        `<rect x="${cx - 22}" y="${cy - 6}" width="44" height="26" rx="5" fill="#cbd5e1" stroke="${I}" stroke-width="2.5"/>` +
        `<circle cx="${cx - 12}" cy="${cy + 7}" r="4" fill="#ef4444"/><circle cx="${cx}" cy="${cy + 7}" r="4" fill="#22c55e"/><circle cx="${cx + 12}" cy="${cy + 7}" r="4" fill="#3b82f6"/>` +
        `<g transform="translate(${(cx - rx * 0.62).toFixed(1)} ${(cy - ry * 0.42).toFixed(1)})"><rect width="24" height="16" fill="${W}" stroke="${I}" stroke-width="2"/><rect width="24" height="5" fill="#0ea5e9"/><rect y="11" width="24" height="5" fill="#16a34a"/><path d="M0 5.5 h24 M0 10.5 h24" stroke="#dc2626" stroke-width="1"/></g>`
      );
    default:
      return "";
  }
}

const SLEEVE: Record<string, string> = {
  "body-tee": W,
  "body-hoodie": "#7c3aed",
  "body-sport": "#2563eb",
  "body-tux": "#111827",
  "body-chopon": "#1e3a8a",
  "body-astro": "#f1f5f9",
};
/** A sleeve over the start (shoulder end) of an arm path. */
const sleeve = (wear: MascotWear, d: string, extra = 0) => {
  const c = wear.body && SLEEVE[wear.body];
  return c
    ? `<path d="${d}" fill="none" stroke="${I}" stroke-width="${21 + extra}" stroke-dasharray="30 999"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${15 + extra}" stroke-dasharray="29 999"/>`
    : "";
};
/** A superhero cape behind the body. */
const cape = (wear: MascotWear, d: string) => (wear.body === "body-cape" ? `<path d="${d}" fill="#dc2626" ${line}/>` : "");

const NECK: Record<string, string> = {
  "neck-bow": `<path d="M66 124 L44 112 L44 136 Z M66 124 L88 112 L88 136 Z" fill="#ef4444" ${line}/><circle cx="66" cy="124" r="6" fill="#b91c1c" stroke="${I}" stroke-width="3"/>`,
  "neck-scarf": `<path d="M30 112 Q66 132 104 108 L108 122 Q66 146 28 126 Z" fill="#22c55e" ${line}/><path d="M86 124 l10 30 l-14 2 l-6 -28 z" fill="#16a34a" ${line}/>
    <path d="M40 118 l4 10 M56 124 l3 10 M72 124 l2 10" stroke="${W}" stroke-width="3" opacity=".7"/>`,
  "neck-medal": `<path d="M48 112 L60 140 M84 112 L72 140" stroke="#2563eb" stroke-width="7"/><circle cx="66" cy="146" r="13" fill="${G}" ${line}/>${star(66, 146, 7, "#f59e0b")}`,
  "neck-chain": `<path d="M34 112 Q66 140 100 108" fill="none" stroke="${G}" stroke-width="7" stroke-dasharray="7 4"/><path d="M34 112 Q66 140 100 108" fill="none" stroke="#d97706" stroke-width="2"/>
    <rect x="56" y="126" width="22" height="24" rx="5" fill="${G}" ${line}/><text x="67" y="144" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="15" fill="${I}">Z</text>`,
  "neck-tie": `<path d="M58 116 h16 l-3 10 h-10 z" fill="#b91c1c" ${line}/><path d="M61 126 h10 l8 40 l-13 12 l-13 -12 z" fill="#dc2626" ${line}/><path d="M64 140 l12 6 M62 154 l14 6" stroke="#fca5a5" stroke-width="3"/>`,
  "neck-flowers": FLOWERS,
  "neck-bandana": `<path d="M28 108 Q66 130 106 104 L72 150 Z" fill="#dc2626" ${line}/><circle cx="56" cy="122" r="2.5" fill="${W}"/><circle cx="76" cy="124" r="2.5" fill="${W}"/><circle cx="68" cy="136" r="2.5" fill="${W}"/><circle cx="88" cy="116" r="2.5" fill="${W}"/>`,
};

/** Hats and medals may stick out of the drawing box; let them show instead of shrinking the cat. */
const OVER = (wear: MascotWear) => (wear.hat || wear.neck || wear.body || wear.hand || wear.fat || wear.muscle ? ` overflow="visible"` : "");

function head(face: MascotFace, hat: boolean, tilt: number, wear: MascotWear = {}) {
  const f = FACES[face];
  const lenses = f.shades
    ? `<circle cx="52" cy="78" r="14" fill="${I}" stroke="${I}" stroke-width="4"/><circle cx="82" cy="74" r="14" fill="${I}" stroke="${I}" stroke-width="4"/><path d="M44 74 l8 -7 M74 70 l8 -7" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>`
    : `<circle cx="52" cy="78" r="14" fill="${W}" stroke="${I}" stroke-width="4"/><circle cx="82" cy="74" r="14" fill="${W}" stroke="${I}" stroke-width="4"/>`;
  // The CSS animation goes on an outer group: a CSS transform would replace the rotate() attribute.
  return `<g class="zk-head"><g transform="rotate(${tilt} 66 80)">
    <g class="zk-ear-l"><path d="M26 66 L28 26 L56 46 Z" fill="${O}" ${line}/><path d="M33 56 L34 36 L50 47 Z" fill="${P}"/></g>
    <g class="zk-ear-r"><path d="M80 42 L104 22 L108 62 Z" fill="${O}" ${line}/><path d="M88 44 L101 32 L103 54 Z" fill="${P}"/></g>
    <ellipse cx="66" cy="80" rx="47" ry="40" fill="${O}" ${line}/>
    <path d="M66 41 v10 M55 44 l3 9 M77 44 l-3 9" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="69" cy="101" rx="22" ry="14" fill="${C}"/>
    <ellipse class="zk-blush" cx="36" cy="96" rx="6" ry="3.5" fill="${P}"/><ellipse class="zk-blush" cx="100" cy="92" rx="6" ry="3.5" fill="${P}"/>
    <g class="zk-whiskers"><path d="M48 100 L26 98 M48 105 L27 108 M90 96 L112 92 M90 101 L112 102" stroke="${I}" stroke-width="2" stroke-linecap="round" opacity=".55"/></g>
    ${lenses}
    <path d="M66 75 q2 -3 2 -3 M38 76 L24 72 M96 72 L110 66" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>
    <g class="zk-look"><g class="${face === "sleep" ? "" : "zk-blink"}">${f.eyes}</g></g>${f.brows ?? ""}
    <path d="M63 92 h11 l-5.5 6 z" fill="${I}" stroke="${I}" stroke-width="2" stroke-linejoin="round"/>
    ${f.mouth}
    ${(wear.face && GLASSES[wear.face]) || ""}
    ${(wear.neck && NECK[wear.neck]) || ""}
    ${(wear.muscle ?? 0) >= 4 ? SWEATBAND : ""}
    ${(wear.hat && HATS[wear.hat]) || (hat ? DOPPI : "")}
  </g></g>`;
}

/** A limb: outlined orange stroke ending in a cream paw. */
function limb(d: string, pawX: number, pawY: number, pawRotate = 0, extra = 0) {
  return `<path d="${d}" fill="none" stroke="${I}" stroke-width="${19 + extra}" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${O}" stroke-width="${13 + extra}" stroke-linecap="round"/>
    <ellipse cx="${pawX}" cy="${pawY}" rx="12" ry="9.5" fill="${C}" ${line} transform="rotate(${pawRotate} ${pawX} ${pawY})"/>`;
}

function tail(d: string, cls: string) {
  return `<g class="${cls}"><path d="${d}" fill="none" stroke="${I}" stroke-width="19" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/></g>`;
}

function lie(face: MascotFace, hat: boolean, wear: MascotWear) {
  return `<svg viewBox="-12 -8 300 198" xmlns="http://www.w3.org/2000/svg"${OVER(wear)}>
    <ellipse class="zk-shadow" cx="150" cy="178" rx="118" ry="8" fill="${I}" opacity=".08"/>
    ${cape(wear, "M110 76 Q190 60 262 92 L290 170 Q190 196 96 172 Z")}
    ${tail("M232 132 C272 128 276 84 250 76", "zk-tail")}
    <g class="zk-belly"><g${bellyT(wear, 152, 150, 0.03, 0.05)}>
      <ellipse cx="152" cy="120" rx="100" ry="58" fill="${O}" ${line}/>
      <path d="M196 84 l-6 12 M212 92 l-8 10 M226 104 l-9 8" stroke="${S}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="150" cy="118" rx="70" ry="50" fill="${C}"/>
      <path d="M146 130 q6 4 12 0" fill="none" stroke="${P}" stroke-width="3" stroke-linecap="round"/>
      ${abs(150, 120, wear)}
      ${belt(wear, 150, 150, 120)}
      ${shirt(wear.body, 152, 120, 100, 58)}
    </g></g>
    <g class="zk-feet"><ellipse cx="236" cy="160" rx="18" ry="12" fill="${C}" ${line}/><ellipse cx="214" cy="170" rx="16" ry="10" fill="${C}" ${line}/></g>
    <g class="zk-paw-tap">${limb("M196 86 Q186 66 164 70", 160, 72, 0, (wear.muscle ?? 0) * 3)}${sleeve(wear, "M196 86 Q186 66 164 70", (wear.muscle ?? 0) * 3)}${biceps(182, 74, -20, wear.muscle ?? 0)}</g>
    <g transform="translate(66 100) scale(1.22) translate(-66 -100)">${head(face, hat, -16, wear)}</g>
    ${held(wear, 40, 120, -20, 1)}${limb("M112 150 Q56 182 42 128", 40, 120, -24, (wear.muscle ?? 0) * 3)}${sleeve(wear, "M112 150 Q56 182 42 128", (wear.muscle ?? 0) * 3)}${biceps(70, 168, 20, wear.muscle ?? 0)}
    ${EXTRAS[face] ?? ""}
  </svg>`;
}

type Upright = "sit" | "jump" | "dance";

function upright(face: MascotFace, hat: boolean, mode: Upright, wear: MascotWear) {
  const jumping = mode === "jump";
  const pawsUp = mode !== "sit";
  const lift = jumping ? -12 : 0;
  const m = wear.muscle ?? 0;
  const arms = gripArms(wear, m) ?? (pawsUp
    ? `<g class="zk-cheer-l">${held(wear, 30, 84, -12)}${limb("M56 146 Q30 122 30 90", 30, 84, 0, m * 3)}${sleeve(wear, "M56 146 Q30 122 30 90", m * 3)}${biceps(36, 122, -60, m)}</g><g class="zk-cheer-r">${limb("M144 146 Q170 122 170 90", 170, 84, 0, m * 3)}${sleeve(wear, "M144 146 Q170 122 170 90", m * 3)}${biceps(164, 122, 60, m)}</g>`
    : limb("M146 146 Q160 176 132 178", 128, 176, 0, m * 3) + sleeve(wear, "M146 146 Q160 176 132 178", m * 3) + biceps(154, 166, 40, m) + `<g class="zk-wave">${held(wear, 32, 88, -8)}${limb("M54 146 Q28 126 32 94", 32, 88, -10, m * 3)}${sleeve(wear, "M54 146 Q28 126 32 94", m * 3)}${biceps(36, 124, -60, m)}</g>`);
  const feet = jumping
    ? `<ellipse cx="76" cy="214" rx="17" ry="10" fill="${C}" ${line} transform="rotate(14 76 214)"/><ellipse cx="124" cy="214" rx="17" ry="10" fill="${C}" ${line} transform="rotate(-14 124 214)"/>`
    : `<ellipse class="zk-step-l" cx="72" cy="218" rx="18" ry="10" fill="${C}" ${line}/><ellipse class="zk-step-r" cx="128" cy="218" rx="18" ry="10" fill="${C}" ${line}/>`;
  const bodyClass = mode === "jump" ? "zk-bounce" : mode === "dance" ? "zk-dance" : "zk-sit";
  return `<svg viewBox="0 -14 200 248" xmlns="http://www.w3.org/2000/svg"${OVER(wear)}>
    <ellipse class="zk-shadow" cx="100" cy="228" rx="${jumping ? 46 : 70}" ry="7" fill="${I}" opacity="${jumping ? 0.05 : 0.08}"/>
    <g class="${bodyClass}"><g transform="translate(0 ${lift})">
      ${tail(jumping ? "M148 190 C188 186 196 130 172 116" : "M150 204 C194 204 200 152 176 140", "zk-tail")}
      ${cape(wear, "M60 112 Q100 98 140 112 L174 226 Q100 242 26 226 Z")}
      <g class="zk-belly"><g${bellyT(wear, 100, 200, 0.045, 0.025)}><ellipse cx="100" cy="162" rx="${66 + m * 3}" ry="60" fill="${O}" ${line}/>
      <ellipse cx="100" cy="172" rx="${46 + m * 2}" ry="44" fill="${C}"/>
      <path d="M94 182 q6 4 12 0" fill="none" stroke="${P}" stroke-width="3" stroke-linecap="round"/>${pecs(100, 140, wear)}${abs(100, 172, wear)}${belt(wear, 100, 190, 112)}${shirt(wear.body, 100, 162, 66 + m * 3, 60)}</g></g>
      ${feet}
      <g transform="translate(100 74) scale(1.25) translate(-66 -80)">${head(face, hat, pawsUp ? 0 : -6, wear)}</g>
      ${delts(wear, [[50 - m, 142], [150 + m, 142]])}
      ${arms}
      <g transform="translate(34 -10)">${EXTRAS[face] ?? ""}</g>
    </g></g>
  </svg>`;
}

/** Fur colours: the cat is drawn orange, then its orange and stripe colours are swapped. */
const SKINS: Record<string, { fur: string; stripe: string }> = {
  "skin-gray": { fur: "#9ca3af", stripe: "#6b7280" },
  "skin-white": { fur: "#f8fafc", stripe: "#cbd5e1" },
  "skin-black": { fur: "#3f3f55", stripe: "#25253a" },
  "skin-purple": { fur: "#a855f7", stripe: "#7e22ce" },
  "skin-ruby": { fur: "#e11d48", stripe: "#9f1239" },
  "skin-gold": { fur: "url(#zk-gold-fur)", stripe: "#b45309" },
};
const GOLD_DEFS = `<defs><linearGradient id="zk-gold-fur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#fbbf24"/><stop offset=".7" stop-color="#f59e0b"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs>`;

function skinned(svg: string, wear: MascotWear) {
  const skin = wear.skin ? SKINS[wear.skin] : undefined;
  if (!skin) return svg;
  let out = svg.split(O).join(skin.fur).split(S).join(skin.stripe);
  if (wear.skin === "skin-gold") out = out.replace(/(<svg[^>]*>)/, `$1${GOLD_DEFS}`);
  return out;
}

export function mascotSvg({
  pose = "lie",
  face = "proud",
  hat = false,
  wear = {},
}: {
  pose?: MascotPose;
  face?: MascotFace;
  hat?: boolean;
  wear?: MascotWear;
} = {}) {
  if (pose === "head") {
    return skinned(`<svg viewBox="6 8 124 122" xmlns="http://www.w3.org/2000/svg"${OVER(wear)}>${head(face, hat, -8, wear)}</svg>`, wear);
  }
  if (pose === "lie") return skinned(lie(face, hat, wear), wear);
  return skinned(upright(face, hat, pose, wear), wear);
}
