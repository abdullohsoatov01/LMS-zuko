// Cartoon SVG art for vehicles and houses (flat style matching the cat mascot).
// Pure string building — safe on server and client.

const INK = "#1d1b4b";
const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const T = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const HI = `fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"`;

function svg(viewBox: string, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`;
}

const shadow = (cx: number, cy: number, rx: number, ry: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" opacity=".08"/>`;

/** Car wheel: dark tyre with a coloured rim. */
function wheel(cx: number, cy: number, r: number, rim = "#cbd5e1"): string {
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2e2a5e" ${S}/>` +
    `<circle cx="${cx}" cy="${cy}" r="${(r * 0.48).toFixed(1)}" fill="${rim}" ${T}/>` +
    `<circle cx="${cx}" cy="${cy}" r="2.5" fill="${INK}"/>`
  );
}

/** Spoked bicycle wheel. */
function spoked(cx: number, cy: number, r: number): string {
  let sp = "";
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 6;
    const dx = (Math.cos(a) * (r - 3)).toFixed(1);
    const dy = (Math.sin(a) * (r - 3)).toFixed(1);
    sp += `<line x1="${cx - +dx}" y1="${cy - +dy}" x2="${cx + +dx}" y2="${cy + +dy}" stroke="${INK}" stroke-width="1.6"/>`;
  }
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" ${S}/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="none" stroke="#94a3b8" stroke-width="2"/>` +
    sp +
    `<circle cx="${cx}" cy="${cy}" r="4" fill="#fbbf24" ${T}/>`
  );
}

const CARS: Record<string, () => string> = {
  "car-bike": () =>
    shadow(110, 108, 80, 5) +
    spoked(56, 84, 22) +
    spoked(164, 84, 22) +
    // frame
    `<path d="M56 84 L104 84 L90 50 Z M104 84 L148 52 L90 50 M148 52 L164 84" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M56 84 L104 84 L90 50 Z M104 84 L148 52 L90 50 M148 52 L164 84" fill="none" stroke="#ef4444" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` +
    // seat post + seat
    `<path d="M90 50 L87 40" ${S} fill="none"/>` +
    `<path d="M74 38 Q86 32 100 38 Q96 44 86 43 Q78 43 74 38 Z" fill="#334155" ${S}/>` +
    // handlebar
    `<path d="M148 52 L144 34 L158 30" fill="none" ${S}/>` +
    `<path d="M156 30 L164 32" stroke="#334155" stroke-width="7" stroke-linecap="round"/>` +
    // pedal + crank
    `<circle cx="104" cy="84" r="6" fill="#fbbf24" ${T}/>` +
    `<path d="M104 84 L112 94" ${T}/><path d="M108 95 L118 95" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,

  "car-scooter": () =>
    shadow(112, 111, 76, 5) +
    // stem
    `<path d="M162 92 L150 26" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M162 92 L150 26" fill="none" stroke="#14b8a6" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M136 26 L164 22" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M134 26.5 L141 25.5 M159 22.5 L167 21.5" stroke="#f97316" stroke-width="7" stroke-linecap="round"/>` +
    // deck
    `<path d="M46 86 L160 86 Q168 86 168 94 L168 96 L46 96 Q40 96 40 91 Q40 86 46 86 Z" fill="#14b8a6" ${S}/>` +
    `<path d="M52 90 L150 90" ${HI}/>` +
    // rear fender
    `<path d="M40 96 Q44 84 58 86" fill="none" ${S}/>` +
    wheel(58, 100, 12, "#99f6e4") +
    wheel(166, 100, 12, "#99f6e4"),

  "car-moped": () =>
    shadow(110, 110, 82, 5) +
    // rear cowl
    `<path d="M34 92 C30 64 54 54 88 56 L110 58 L112 92 Z" fill="#6ee7b7" ${S}/>` +
    `<path d="M46 74 C48 64 60 60 76 60" ${HI}/>` +
    // floorboard
    `<path d="M106 82 L146 82 L146 92 L106 92 Z" fill="#34d399" ${S}/>` +
    // front shield
    `<path d="M140 92 L148 52 Q150 42 160 42 L166 42 Q170 66 164 92 Z" fill="#6ee7b7" ${S}/>` +
    // seat
    `<path d="M52 56 Q54 44 70 44 L104 46 Q110 52 104 57 L60 58 Z" fill="#7c4a2d" ${S}/>` +
    // handlebar + headlight
    `<path d="M160 42 L158 30 M146 30 L170 30" fill="none" ${S}/>` +
    `<circle cx="172" cy="38" r="8" fill="#fde047" ${S}/>` +
    `<circle cx="174" cy="36" r="2.5" fill="#fff"/>` +
    `<path d="M150 30 L146 20" ${T}/><circle cx="145" cy="18" r="4" fill="#bae6fd" ${T}/>` +
    // front fender
    `<path d="M144 88 Q160 72 176 88" fill="#6ee7b7" ${S}/>` +
    wheel(60, 94, 16) +
    wheel(160, 94, 16),

  "car-mini": () =>
    shadow(110, 108, 90, 5) +
    `<path d="M28 92 L28 72 Q28 60 42 58 L62 56 Q74 26 110 26 Q146 26 160 56 L178 60 Q194 64 194 78 L194 92 Z" fill="#ef4444" ${S}/>` +
    `<path d="M74 55 Q82 36 106 35 L106 55 Z" fill="#bae6fd" ${S}/>` +
    `<path d="M114 55 L114 35 Q140 36 150 55 Z" fill="#bae6fd" ${S}/>` +
    `<path d="M84 50 L96 40 M122 50 L132 41" ${HI}/>` +
    `<path d="M40 66 Q60 62 70 62" ${HI}/>` +
    `<path d="M110 60 L110 88 M120 68 L128 68" ${T} fill="none"/>` +
    `<circle cx="187" cy="72" r="5" fill="#fde047" ${T}/>` +
    `<rect x="26" y="68" width="7" height="9" rx="2" fill="#fb923c" ${T}/>` +
    `<path d="M24 88 L38 88 M182 88 L198 88" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
    wheel(66, 92, 15) +
    wheel(156, 92, 15),

  "car-jeep": () =>
    shadow(112, 108, 96, 5) +
    // roof rack
    `<path d="M76 24 L76 18 L148 18 L148 24 M92 18 L92 24 M110 18 L110 24 M128 18 L128 24" fill="none" ${T}/>` +
    `<path d="M30 88 L30 56 L62 54 L74 26 L150 26 L152 52 L194 56 Q198 57 198 62 L198 88 Z" fill="#6b8e23" ${S}/>` +
    `<path d="M82 50 L90 33 L110 33 L110 50 Z" fill="#bae6fd" ${S}/>` +
    `<path d="M118 33 L144 33 L145 50 L118 50 Z" fill="#bae6fd" ${S}/>` +
    `<path d="M94 46 L102 37 M124 46 L132 38" ${HI}/>` +
    `<path d="M40 64 L188 64" stroke="#4d6b16" stroke-width="3"/>` +
    `<path d="M114 56 L114 86 M124 70 L132 70" ${T} fill="none"/>` +
    // grill + light
    `<path d="M188 66 L188 80 M192 66 L192 80" ${T}/>` +
    `<circle cx="192" cy="60" r="4" fill="#fde047" ${T}/>` +
    `<path d="M178 92 L204 92" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
    // spare tyre
    `<circle cx="24" cy="66" r="15" fill="#2e2a5e" ${S}/><circle cx="24" cy="66" r="7" fill="#a3b18a" ${T}/>` +
    // arches
    `<path d="M38 88 Q38 64 62 64 Q86 64 86 88" fill="#4d6b16" ${S}/>` +
    `<path d="M138 88 Q138 64 162 64 Q186 64 186 88" fill="#4d6b16" ${S}/>` +
    wheel(62, 88, 19, "#d9e4b5") +
    wheel(162, 88, 19, "#d9e4b5"),

  "car-sport": () =>
    shadow(112, 110, 100, 5) +
    // spoiler
    `<path d="M30 66 L26 52" ${S}/>` +
    `<path d="M10 46 L46 46 L44 54 L12 54 Z" fill="#facc15" ${S}/>` +
    `<path d="M16 94 L16 76 Q18 66 34 64 L70 60 Q92 40 124 42 Q146 44 162 60 L196 66 Q210 70 210 82 L210 94 Z" fill="#facc15" ${S}/>` +
    `<path d="M80 60 Q96 49 120 48 Q138 49 150 60 Z" fill="#bae6fd" ${S}/>` +
    `<path d="M114 52 L114 60" ${T}/>` +
    `<path d="M94 57 L104 51" ${HI}/>` +
    // racing stripes
    `<path d="M18 74 L208 74 L208 79 L18 79 Z M18 84 L208 84 L208 87 L18 87 Z" fill="${INK}"/>` +
    `<path d="M92 48 Q110 40 132 44" fill="none" stroke="${INK}" stroke-width="5"/>` +
    `<path d="M190 68 L202 70 Q205 72 200 72 L190 71 Z" fill="#fff" ${T}/>` +
    `<rect x="14" y="68" width="8" height="5" rx="2" fill="#ef4444" ${T}/>` +
    wheel(58, 94, 16, "#e5e7eb") +
    wheel(166, 94, 16, "#e5e7eb"),

  "car-super": () =>
    `<defs><radialGradient id="zkcar-super-glow" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0" stop-color="#22d3ee" stop-opacity=".9"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="zkcar-super-body" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#3b0f7a"/></linearGradient></defs>` +
    `<ellipse cx="112" cy="108" rx="106" ry="11" fill="url(#zkcar-super-glow)"/>` +
    // wing
    `<path d="M24 70 L20 58" ${S}/>` +
    `<path d="M6 54 L40 52 L38 58 L8 60 Z" fill="#1e1b4b" ${S}/>` +
    `<path d="M10 96 L12 80 Q14 70 30 66 L86 56 Q110 40 140 46 L206 74 Q214 79 213 96 Z" fill="url(#zkcar-super-body)" ${S}/>` +
    `<path d="M92 58 Q112 47 136 50 L168 64 Z" fill="#1e1b4b" ${S}/>` +
    `<path d="M108 54 Q118 50 130 51" fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-linecap="round"/>` +
    // intake
    `<path d="M88 78 L120 72 L112 86 Z" fill="#1e1b4b" ${T}/>` +
    // neon lines
    `<path d="M22 86 L84 80 M126 76 L200 82" stroke="#22d3ee" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M196 74 L210 80" stroke="#a5f3fc" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M12 72 L22 70" stroke="#f472b6" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M40 70 Q60 64 80 62" ${HI}/>` +
    wheel(60, 96, 16, "#22d3ee") +
    wheel(168, 96, 16, "#22d3ee"),
};

export function carSvg(id: string): string {
  const f = CARS[id];
  return f ? svg("0 0 220 120", f()) : "";
}

// ---------------------------------------------------------------- houses

function win(x: number, y: number, w: number, h: number, frame = "#fff", glass = "#93c5fd"): string {
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${frame}" ${S}/>` +
    `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" fill="${glass}" ${T}/>` +
    `<path d="M${x + w / 2} ${y + 5} L${x + w / 2} ${y + h - 5} M${x + 5} ${y + h / 2} L${x + w - 5} ${y + h / 2}" ${T}/>`
  );
}

function bigGlass(x: number, y: number, w: number, h: number): string {
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#60a5fa" ${S}/>` +
    `<path d="M${x + 8} ${y + h - 8} L${x + Math.min(w, h) * 0.6} ${y + 8}" ${HI}/>` +
    (w > 40 ? `<path d="M${x + w / 2} ${y} L${x + w / 2} ${y + h}" ${T}/>` : "")
  );
}

function railing(x1: number, x2: number, y: number): string {
  let posts = "";
  for (let x = x1; x <= x2 + 0.1; x += (x2 - x1) / Math.max(1, Math.round((x2 - x1) / 9))) {
    posts += `M${x.toFixed(1)} ${y} L${x.toFixed(1)} ${y - 14} `;
  }
  return `<path d="${posts}M${x1 - 2} ${y - 14} L${x2 + 2} ${y - 14}" fill="none" ${T}/>`;
}

const HOUSES: Record<string, () => string> = {
  "house-hut": () =>
    shadow(130, 202, 60, 6) +
    `<path d="M92 200 L96 140 L164 140 L168 200 Z" fill="#b7794a" ${S}/>` +
    `<path d="M104 160 Q110 156 116 160 M146 176 Q152 172 158 176 M106 186 Q112 182 118 186" fill="none" stroke="#8b5a2b" stroke-width="2.5" stroke-linecap="round"/>` +
    `<path d="M118 200 L118 174 Q130 160 142 174 L142 200 Z" fill="#5b3a1e" ${S}/>` +
    `<path d="M74 148 L130 94 L186 148 Q130 158 74 148 Z" fill="#e9c46a" ${S}/>` +
    `<path d="M96 146 L112 120 M116 150 L124 112 M140 150 L136 112 M162 146 L148 120" fill="none" stroke="#b8892b" stroke-width="2.5" stroke-linecap="round"/>` +
    `<path d="M124 100 L130 86 L136 100" fill="#e9c46a" ${S}/>`,

  "house-tent": () =>
    shadow(130, 202, 90, 7) +
    `<path d="M30 200 L54 196 M230 200 L206 196" ${T}/>` +
    `<path d="M48 200 L130 70 L212 200 Z" fill="#f97316" ${S}/>` +
    `<path d="M130 70 L90 200 M130 70 L176 200" fill="none" stroke="#c2410c" stroke-width="2.5"/>` +
    `<path d="M130 112 L104 200 L156 200 Z" fill="#7c2d12" ${S}/>` +
    `<path d="M130 112 L156 200 L180 184 Z" fill="#fdba74" ${S}/>` +
    `<path d="M70 176 L100 126" ${HI}/>` +
    `<path d="M130 70 L130 38" ${S}/>` +
    `<path d="M130 38 L156 45 L130 53 Z" fill="#ef4444" ${S}/>`,

  "house-wood": () =>
    shadow(130, 203, 100, 7) +
    // smoke
    `<circle cx="181" cy="52" r="8" fill="#e5e7eb" ${T}/><circle cx="192" cy="36" r="10" fill="#e5e7eb" ${T}/><circle cx="208" cy="20" r="12" fill="#f1f5f9" ${T}/>` +
    `<rect x="170" y="62" width="22" height="44" fill="#9ca3af" ${S}/>` +
    `<rect x="58" y="118" width="144" height="82" fill="#b45309" ${S}/>` +
    `<path d="M58 132 L202 132 M58 146 L202 146 M58 160 L202 160 M58 174 L202 174 M58 188 L202 188" stroke="#7c3a0a" stroke-width="2.5"/>` +
    [125, 139, 153, 167, 181, 194].map((y) => `<circle cx="58" cy="${y}" r="6" fill="#d97706" ${T}/><circle cx="202" cy="${y}" r="6" fill="#d97706" ${T}/>`).join("") +
    `<path d="M40 124 L130 62 L220 124 Z" fill="#7c2d12" ${S}/>` +
    `<path d="M70 112 L126 74" ${HI}/>` +
    win(76, 138, 38, 34, "#fde68a") +
    `<rect x="140" y="146" width="32" height="54" rx="3" fill="#78350f" ${S}/>` +
    `<circle cx="164" cy="174" r="3" fill="#fbbf24"/>`,

  "house-brick": () =>
    shadow(130, 203, 104, 7) +
    `<rect x="164" y="48" width="22" height="40" fill="#b91c1c" ${S}/>` +
    `<rect x="48" y="108" width="164" height="92" fill="#d9483b" ${S}/>` +
    `<path d="M50 124 L210 124 M50 140 L210 140 M50 156 L210 156 M50 172 L210 172 M50 188 L210 188" stroke="#a5281e" stroke-width="2"/>` +
    `<path d="M70 108 L70 124 M110 124 L110 140 M90 140 L90 156 M190 108 L190 124 M170 156 L170 172 M60 172 L60 188 M200 172 L200 188 M150 108 L150 124" stroke="#a5281e" stroke-width="2"/>` +
    `<path d="M32 114 L130 44 L228 114 Z" fill="#7f1d1d" ${S}/>` +
    `<path d="M64 102 L124 58" ${HI}/>` +
    `<circle cx="130" cy="88" r="11" fill="#fff" ${S}/><circle cx="130" cy="88" r="6" fill="#93c5fd" ${T}/>` +
    win(62, 124, 40, 36) +
    win(158, 124, 40, 36) +
    `<rect x="112" y="142" width="36" height="58" rx="4" fill="#7c3a0a" ${S}/>` +
    `<circle cx="140" cy="172" r="3" fill="#fbbf24"/>` +
    `<path d="M104 200 L156 200" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,

  "house-villa": () =>
    shadow(130, 204, 116, 7) +
    // bush
    `<circle cx="22" cy="190" r="13" fill="#4ade80" ${S}/><circle cx="238" cy="190" r="13" fill="#4ade80" ${S}/>` +
    // ground floor
    `<rect x="26" y="146" width="208" height="54" fill="#f8fafc" ${S}/>` +
    bigGlass(40, 158, 70, 42) +
    bigGlass(124, 158, 30, 42) +
    bigGlass(168, 158, 52, 30) +
    // first floor
    `<rect x="26" y="100" width="166" height="46" fill="#cbd5e1" ${S}/>` +
    bigGlass(76, 110, 100, 30) +
    railing(196, 230, 146) +
    // second floor (cantilever)
    `<rect x="68" y="56" width="152" height="44" fill="#f8fafc" ${S}/>` +
    bigGlass(82, 66, 56, 28) +
    bigGlass(150, 66, 56, 28) +
    railing(30, 64, 100) +
    // roof slabs
    `<path d="M62 56 L226 56 M20 146 L240 146 M20 100 L198 100" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M40 112 L40 140 M54 112 L54 140" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>`,

  "house-castle": () => {
    const merlons = (x1: number, x2: number, y: number, n: number) => {
      let s = "";
      const w = (x2 - x1) / (2 * n - 1);
      for (let i = 0; i < n; i++) s += `<rect x="${(x1 + i * 2 * w).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="12" fill="#94a3b8" ${S}/>`;
      return s;
    };
    const tower = (x: number) =>
      `<rect x="${x}" y="74" width="46" height="126" fill="#a3b1c2" ${S}/>` +
      `<path d="M${x + 23} 104 L${x + 23} 120 M${x + 23} 146 L${x + 23} 162" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M${x + 6} 132 L${x + 16} 132 M${x + 28} 182 L${x + 40} 182 M${x + 8} 90 L${x + 18} 90" stroke="#7c8aa0" stroke-width="2.5" stroke-linecap="round"/>` +
      `<path d="M${x - 6} 76 L${x + 23} 22 L${x + 52} 76 Z" fill="#3b82f6" ${S}/>` +
      `<path d="M${x + 8} 66 L${x + 20} 40" ${HI}/>` +
      `<path d="M${x + 23} 22 L${x + 23} 6" ${S}/>` +
      `<path d="M${x + 23} 6 L${x + 41} 11 L${x + 23} 16 Z" fill="#ef4444" ${T}/>`;
    return (
      shadow(130, 204, 118, 7) +
      merlons(70, 190, 88, 6) +
      `<rect x="66" y="100" width="128" height="100" fill="#94a3b8" ${S}/>` +
      `<path d="M74 116 L94 116 M150 124 L172 124 M80 140 L100 140 M164 150 L184 150 M76 176 L94 176 M166 182 L186 182" stroke="#64748b" stroke-width="2.5" stroke-linecap="round"/>` +
      `<path d="M104 200 L104 152 Q130 120 156 152 L156 200 Z" fill="#78350f" ${S}/>` +
      `<path d="M117 200 L117 140 M130 200 L130 134 M143 200 L143 140 M106 164 L154 164 M105 182 L155 182" stroke="#facc15" stroke-width="2.5"/>` +
      `<path d="M120 116 L120 126 M140 116 L140 126" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
      tower(22) +
      tower(192)
    );
  },

  "house-palace": () => {
    const minaret = (cx: number) =>
      `<path d="M${cx - 12} 200 L${cx - 9} 74 L${cx + 9} 74 L${cx + 12} 200 Z" fill="url(#zkhouse-palace-tile)" ${S}/>` +
      `<path d="M${cx - 11} 150 L${cx + 11} 150 M${cx - 10} 112 L${cx + 10} 112" stroke="#fbbf24" stroke-width="3"/>` +
      `<rect x="${cx - 15}" y="66" width="30" height="9" rx="2" fill="url(#zkhouse-palace-gold)" ${S}/>` +
      `<path d="M${cx - 10} 66 Q${cx - 10} 46 ${cx} 40 Q${cx + 10} 46 ${cx + 10} 66 Z" fill="#2dd4bf" ${S}/>` +
      `<path d="M${cx} 40 L${cx} 30" ${T}/><circle cx="${cx}" cy="28" r="3" fill="#fbbf24" ${T}/>`;
    const wing = (x: number) =>
      `<rect x="${x}" y="112" width="44" height="88" fill="#2563eb" ${S}/>` +
      `<path d="M${x + 10} 200 L${x + 10} 156 Q${x + 10} 140 ${x + 22} 134 Q${x + 34} 140 ${x + 34} 156 L${x + 34} 200 Z" fill="#1e3a8a" stroke="#fbbf24" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M${x + 14} 128 L${x + 30} 128" stroke="#5eead4" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M${x} 120 L${x + 44} 120" stroke="#fbbf24" stroke-width="3"/>`;
    const diamonds = [100, 115, 130, 145, 160]
      .map((x) => `<path d="M${x} 70 L${x + 5} 75 L${x} 80 L${x - 5} 75 Z" fill="#fde68a"/>`)
      .join("");
    return (
      `<defs>` +
      `<linearGradient id="zkhouse-palace-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></linearGradient>` +
      `<linearGradient id="zkhouse-palace-dome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5eead4"/><stop offset="1" stop-color="#0d9488"/></linearGradient>` +
      `<linearGradient id="zkhouse-palace-tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#0e7490"/></linearGradient>` +
      `</defs>` +
      shadow(130, 204, 124, 7) +
      // main dome
      `<rect x="106" y="50" width="48" height="12" fill="url(#zkhouse-palace-gold)" ${S}/>` +
      `<path d="M98 52 Q96 18 130 8 Q164 18 162 52 Z" fill="url(#zkhouse-palace-dome)" ${S}/>` +
      `<path d="M115 50 Q112 26 130 10 M145 50 Q148 26 130 10 M130 10 L130 50" fill="none" stroke="#0f766e" stroke-width="2"/>` +
      `<path d="M106 40 Q108 24 120 16" ${HI}/>` +
      `<circle cx="130" cy="5" r="3.5" fill="#fbbf24" ${T}/>` +
      wing(40) +
      wing(176) +
      minaret(26) +
      minaret(234) +
      // portal (pishtaq)
      `<rect x="80" y="62" width="100" height="138" fill="url(#zkhouse-palace-tile)" ${S}/>` +
      `<rect x="80" y="62" width="100" height="22" fill="#1e40af" ${S}/>` +
      diamonds +
      `<path d="M96 200 L96 124 Q96 98 130 84 Q164 98 164 124 L164 200 Z" fill="url(#zkhouse-palace-gold)" ${S}/>` +
      `<path d="M104 200 L104 126 Q104 106 130 94 Q156 106 156 126 L156 200 Z" fill="#1e3a8a" ${S}/>` +
      `<path d="M116 200 L116 160 Q116 146 130 140 Q144 146 144 160 L144 200 Z" fill="#7c2d12" ${S}/>` +
      `<path d="M130 140 L130 200" ${T}/>` +
      `<path d="M114 124 L130 112 L146 124 L130 136 Z" fill="#5eead4" ${T}/>` +
      `<path d="M86 96 L86 192 M174 96 L174 192" stroke="#fde68a" stroke-width="2.5" stroke-dasharray="4 6" stroke-linecap="round"/>`
    );
  },
};

export function houseSvg(id: string): string {
  const f = HOUSES[id];
  return f ? svg("0 0 260 220", f()) : "";
}
