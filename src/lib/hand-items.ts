// Items Zuko the cat can hold in a raised paw, drawn as SVG fragments (no <svg> wrapper).
// Item-local coordinates: the grip point (where the paw closes) is the origin (0,0); the paw is
// drawn ON TOP of the item there, so every handle passes through the origin. Items extend mostly
// upward and stay inside x ∈ [-45, 45], y ∈ [-90, 30]. Gradient/filter ids use the "zkh-<item>-" prefix.

const I = "#1d1b4b"; // indigo outline
const W = "#ffffff";
const G = "#ffd23f"; // gold
const GD = "#f2a516"; // dark gold
const WOOD = "#c47a3a";
const WOODD = "#9a5a26";
const STEEL = "#cfd8e3";
const STEELD = "#9aa8b8";

const L = `stroke="${I}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const T = `stroke="${I}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`; // thin detail lines
const hl = (w = 3) => `fill="none" stroke="${W}" stroke-width="${w}" stroke-linecap="round"`; // white highlight stroke

const star5 = (cx: number, cy: number, r: number, fill: string, extra = "") => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}" ${extra}/>`;
};

const sparkle = (cx: number, cy: number, r: number, fill: string) =>
  `<path d="M${cx} ${cy - r} Q${cx + r * 0.18} ${cy - r * 0.18} ${cx + r} ${cy} Q${cx + r * 0.18} ${cy + r * 0.18} ${cx} ${cy + r} Q${cx - r * 0.18} ${cy + r * 0.18} ${cx - r} ${cy} Q${cx - r * 0.18} ${cy - r * 0.18} ${cx} ${cy - r}Z" fill="${fill}"/>`;

const icecream = `<g>
<path d="M-17 -30 L17 -30 L0 24 Z" fill="#f2b45c" ${L}/>
<path d="M-11 -24 L8 -4 M-5 -30 L12 -12 M4 -30 L14 -21 M11 -24 L-8 -4 M5 -30 L-12 -12 M-4 -30 L-14 -21" fill="none" stroke="#c27a26" stroke-width="2" stroke-linecap="round"/>
<path d="M-20 -30 C-27 -44 -18 -60 0 -60 C18 -60 27 -44 20 -30 C17 -24 13 -32 9 -27 C5 -22 2 -30 -2 -26 C-6 -22 -9 -31 -13 -26 C-16 -23 -18 -27 -20 -30 Z" fill="#ff8fc4" ${L}/>
<path d="M-12 -44 Q-10 -52 -3 -54" ${hl()}/>
<path d="M2 -60 Q4 -70 11 -74" fill="none" ${L}/>
<circle cx="1" cy="-64" r="7" fill="#e5203a" ${L}/>
<circle cx="-1" cy="-66" r="1.8" fill="${W}"/>
</g>`;

const balloon = `<g>
<path d="M0 6 C-6 -4 6 -12 0 -22 C-5 -30 4 -34 0 -38" fill="none" stroke="${I}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M0 -40 L-5 -34 L5 -34 Z" fill="#e5203a" ${L}/>
<path d="M0 -40 C-24 -42 -28 -64 -24 -74 C-20 -86 -8 -89 0 -89 C8 -89 20 -86 24 -74 C28 -64 24 -42 0 -40 Z" fill="#ff3b4e" ${L}/>
<path d="M-14 -72 Q-13 -80 -6 -83" ${hl(4)}/>
<circle cx="-15" cy="-65" r="2" fill="${W}"/>
</g>`;

const pencil = `<g>
<path d="M-7 10 L7 10 L7 18 Q7 24 0 24 Q-7 24 -7 18 Z" fill="#ff8fb0" ${L}/>
<rect x="-7" y="3" width="14" height="7" fill="${STEELD}" ${L}/>
<path d="M-7 3 L-7 -58 L7 -58 L7 3 Z" fill="#ffcf1f" ${L}/>
<path d="M-2.3 1 L-2.3 -56 M2.3 1 L2.3 -56" stroke="#e8a800" stroke-width="2"/>
<path d="M-7 -58 L0 -80 L7 -58 Z" fill="#f6d2a2" ${L}/>
<path d="M-3 -70 L0 -80 L3 -70 Z" fill="${I}" ${T}/>
<path d="M-4.6 -6 L-4.6 -50" ${hl(2)}/>
</g>`;

const book = `<g>
<path d="M-24 -66 L20 -66 Q26 -66 26 -60 L26 -4 Q26 2 20 2 L-24 2 Z" fill="#fff5eb" ${L}/>
<path d="M21 -60 L21 -4 M17 -62 L17 -2" stroke="#d9c7b0" stroke-width="1.8"/>
<path d="M-24 -66 L14 -66 L14 2 L-24 2 Q-28 2 -28 -2 L-28 -62 Q-28 -66 -24 -66 Z" fill="#e5283c" ${L}/>
<path d="M-20 -66 L-20 2" stroke="#a8172a" stroke-width="3"/>
<rect x="-12" y="-52" width="20" height="13" rx="2" fill="#ffd23f" ${T}/>
<path d="M4 2 L4 14 L7 10 L10 14 L10 2" fill="${G}" ${T}/>
<path d="M-15 -60 L8 -60" ${hl()}/>
</g>`;

const pizza = `<g>
<path d="M0 10 L-31 -58 Q0 -70 31 -58 Z" fill="#ffd34e" ${L}/>
<path d="M-31 -58 Q0 -70 31 -58 L34 -66 Q0 -82 -34 -66 Z" fill="#d98a3a" ${L}/>
<path d="M-20 -42 q2 6 -2 10 M18 -46 q-3 6 1 12 M-4 -18 q2 5 -1 9" fill="none" stroke="#f0a500" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="-10" cy="-45" r="6.5" fill="#e5283c" ${T}/>
<circle cx="11" cy="-36" r="6" fill="#e5283c" ${T}/>
<circle cx="-1" cy="-20" r="5" fill="#e5283c" ${T}/>
<circle cx="-12" cy="-47" r="1.5" fill="${W}"/>
<path d="M-26 -71 Q-10 -76 6 -75" ${hl()}/>
</g>`;

// Flag of Uzbekistan: blue / white / green with thin red fimbriations, crescent and stars on blue.
const FX = 3;
const FY = -86;
const FW = 41;
const flagStars = (() => {
  const s: string[] = [];
  const pos = [
    [26, -82], [32, -82], [38, -82],
    [20, -77], [26, -77], [32, -77], [38, -77],
  ];
  for (const [x, y] of pos) s.push(star5(x, y, 1.9, W));
  return s.join("");
})();
const flag = `<g>
<rect x="-3" y="-86" width="6" height="112" rx="3" fill="${WOOD}" ${L}/>
<path d="M-1 -80 L-1 18" stroke="#e0a066" stroke-width="1.5" stroke-linecap="round"/>
<rect x="${FX}" y="${FY}" width="${FW}" height="12" fill="#1eb5e6"/>
<rect x="${FX}" y="${FY + 12}" width="${FW}" height="1.6" fill="#ce1126"/>
<rect x="${FX}" y="${FY + 13.6}" width="${FW}" height="9.4" fill="${W}"/>
<rect x="${FX}" y="${FY + 23}" width="${FW}" height="1.6" fill="#ce1126"/>
<rect x="${FX}" y="${FY + 24.6}" width="${FW}" height="11.4" fill="#1eb53a"/>
<circle cx="11.5" cy="-80" r="4.4" fill="${W}"/>
<circle cx="13.3" cy="-80.6" r="3.9" fill="#1eb5e6"/>
${flagStars}
<rect x="${FX}" y="${FY}" width="${FW}" height="36" fill="none" ${L}/>
<circle cx="0" cy="-87" r="4.5" fill="${G}" ${L}/>
</g>`;

const phone = `<g>
<rect x="-17" y="-62" width="34" height="68" rx="7" fill="#2b2a5e" ${L}/>
<rect x="-13" y="-56" width="26" height="54" rx="3" fill="#7fe3ff"/>
<rect x="-10" y="-50" width="8" height="8" rx="2" fill="#ff6a13"/>
<rect x="2" y="-50" width="8" height="8" rx="2" fill="#ffd23f"/>
<rect x="-10" y="-38" width="8" height="8" rx="2" fill="#4ade80"/>
<rect x="2" y="-38" width="8" height="8" rx="2" fill="#f472b6"/>
<path d="M-10 -12 L10 -12 M-10 -20 L4 -20" stroke="${W}" stroke-width="2.6" stroke-linecap="round"/>
<rect x="-5" y="-60" width="10" height="2.6" rx="1.3" fill="#11103a"/>
<path d="M6 -54 L12 -54 M12 -54 L12 -48" ${hl(2)} opacity="0.9"/>
</g>`;

const umbrella = `<g>
<path d="M0 -52 L0 14 Q0 22 -7 22 Q-13 22 -13 16" fill="none" stroke="${I}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M0 -52 L0 14 Q0 22 -7 22 Q-13 22 -13 16" fill="none" stroke="${WOOD}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-42 -50 C-42 -72 -24 -84 0 -84 C24 -84 42 -72 42 -50 Q35.5 -57 28 -50 Q21 -57 14 -50 Q7 -57 0 -50 Q-7 -57 -14 -50 Q-21 -57 -28 -50 Q-35.5 -57 -42 -50 Z" fill="#ef2b3f" ${L}/>
<path d="M-14 -50 C-16 -66 -10 -78 0 -84 C10 -78 16 -66 14 -50 Q7 -57 0 -50 Q-7 -57 -14 -50 Z" fill="#ff6b7a" ${T}/>
<path d="M-28 -50 C-30 -64 -18 -78 0 -84 M28 -50 C30 -64 18 -78 0 -84" fill="none" ${T}/>
<path d="M0 -84 L0 -90" ${L}/>
<path d="M-32 -60 Q-30 -71 -20 -77" ${hl()}/>
</g>`;

const mic = `<g>
<path d="M-7 -28 L7 -28 L4 20 Q0 24 -4 20 Z" fill="#2b2a5e" ${L}/>
<path d="M-3.5 -22 L-2 14" stroke="#5a5896" stroke-width="2" stroke-linecap="round"/>
<rect x="-11" y="-36" width="22" height="9" rx="2" fill="${G}" ${L}/>
<circle cx="0" cy="-54" r="19" fill="${STEEL}" ${L}/>
<path d="M-18 -54 L18 -54 M0 -72 L0 -36 M-13 -67 L13 -41 M13 -67 L-13 -41 M-16 -63 Q0 -58 16 -63 M-16 -45 Q0 -50 16 -45 M-9 -71 Q-4 -54 -9 -37 M9 -71 Q4 -54 9 -37" fill="none" stroke="${STEELD}" stroke-width="1.6"/>
<circle cx="0" cy="-54" r="19" fill="none" ${L}/>
<path d="M-12 -62 Q-9 -68 -3 -70" ${hl()}/>
</g>`;

const hammer = `<g>
<path d="M-5 -60 L5 -60 L5.5 18 Q0 24 -5.5 18 Z" fill="${WOOD}" ${L}/>
<path d="M-1.5 -54 L-1.5 14" stroke="#e0a066" stroke-width="2" stroke-linecap="round"/>
<path d="M-8 -80 L14 -80 L14 -58 L-8 -58 Q-16 -58 -22 -64 Q-30 -72 -34 -84 Q-24 -78 -16 -78 Z" fill="${STEELD}" ${L}/>
<rect x="12" y="-84" width="14" height="30" rx="3" fill="${STEEL}" ${L}/>
<path d="M-7 -75 L9 -75 M16 -79 L16 -59" ${hl()}/>
</g>`;

const laptop = `<g>
<path d="M-28 -60 Q-28 -64 -24 -64 L24 -64 Q28 -64 28 -60 L28 -8 L-28 -8 Z" fill="#8f9bb3" ${L}/>
<rect x="-23" y="-59" width="46" height="46" rx="2" fill="#7fe3ff"/>
<path d="M-17 -50 L-5 -50 M-17 -43 L3 -43 M-17 -36 L-2 -36" stroke="#1d6fd6" stroke-width="2.6" stroke-linecap="round"/>
<rect x="5" y="-38" width="12" height="18" rx="2" fill="#ff6a13"/>
<path d="M-17 -27 L-6 -27" stroke="#1eb53a" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-36 2 L36 2 L29 -8 L-29 -8 Z" fill="#b8c2d6" ${L}/>
<path d="M-24 -5 L24 -5" stroke="#7d879e" stroke-width="1.6" stroke-dasharray="3 2"/>
<path d="M10 -55 L18 -55" ${hl(2.4)}/>
</g>`;

const waterGun = `<g>
<path d="M-9 -16 L7 -16 L5 14 Q0 18 -8 14 Q-12 0 -9 -16 Z" fill="#4ade80" ${L}/>
<path d="M-6 -6 L2 -6 M-7 2 L1 2" stroke="#1f9d55" stroke-width="2.2" stroke-linecap="round"/>
<path d="M8 -16 Q10 -4 18 -4 Q20 -4 20 -8" fill="none" ${L}/>
<path d="M10 -16 L12 -9" ${L}/>
<path d="M-20 -32 Q-22 -32 -22 -28 L-22 -18 Q-22 -14 -18 -14 L32 -14 L32 -32 Z" fill="#ff8a1f" ${L}/>
<rect x="30" y="-28" width="12" height="10" rx="2" fill="#4ade80" ${L}/>
<path d="M-12 -24 L24 -24" stroke="#d9530a" stroke-width="2" stroke-linecap="round"/>
<rect x="-12" y="-56" width="30" height="24" rx="6" fill="#d4f6ff" ${L}/>
<path d="M-9 -44 Q-1 -48 7 -44 Q12 -42 15 -44 L15 -38 Q15 -35 12 -35 L-6 -35 Q-9 -35 -9 -38 Z" fill="#3aa0ff"/>
<rect x="-12" y="-56" width="30" height="24" rx="6" fill="none" ${L}/>
<rect x="-2" y="-62" width="10" height="6" rx="1.5" fill="#4ade80" ${L}/>
<path d="M-7 -51 L-7 -45" ${hl()}/>
<circle cx="-14" cy="-23" r="2" fill="${W}"/>
<path d="M44 -26 q3 -1 4 -4 M45 -20 q3 1 4 3" fill="none" stroke="#3aa0ff" stroke-width="2.2" stroke-linecap="round"/>
</g>`;

const guitar = `<g>
<path d="M0 1 C-11 1 -19 2 -19 9 C-19 13 -15 14 -16 16 C-26 19 -26 30 -12 30 L12 30 C26 30 26 19 16 16 C15 14 19 13 19 9 C19 2 11 1 0 1 Z" fill="#e8933a" ${L}/>
<circle cx="0" cy="18" r="5" fill="#5a2e10" ${T}/>
<rect x="-7" y="24" width="14" height="3.5" rx="1.5" fill="#5a2e10"/>
<path d="M-5 -58 L5 -58 L5 12 L-5 12 Z" fill="#7a4520" ${L}/>
<path d="M-5 -48 L5 -48 M-5 -38 L5 -38 M-5 -28 L5 -28 M-5 -18 L5 -18" stroke="#d8c8a8" stroke-width="1.6"/>
<path d="M-1.8 -58 L-1.8 25 M1.8 -58 L1.8 25" stroke="${W}" stroke-width="1" opacity="0.9"/>
<path d="M-8 -58 L-9 -80 Q0 -86 9 -80 L8 -58 Z" fill="#5a2e10" ${L}/>
<circle cx="-12" cy="-74" r="2.6" fill="${STEEL}" ${T}/>
<circle cx="-12" cy="-64" r="2.6" fill="${STEEL}" ${T}/>
<circle cx="12" cy="-74" r="2.6" fill="${STEEL}" ${T}/>
<circle cx="12" cy="-64" r="2.6" fill="${STEEL}" ${T}/>
<path d="M-18 20 Q-19 24 -15 27" ${hl()}/>
</g>`;

const axe = `<g>
<path d="M-4.5 -80 L4.5 -80 L5 18 Q0 24 -5 18 Z" fill="${WOOD}" ${L}/>
<path d="M-1 -74 L-1 14" stroke="#e0a066" stroke-width="2" stroke-linecap="round"/>
<path d="M4 -82 L16 -84 Q30 -88 36 -84 Q42 -66 36 -48 Q30 -45 16 -50 L4 -54 Z" fill="${STEEL}" ${L}/>
<path d="M30 -84 Q36 -66 31 -49" fill="none" stroke="${W}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M-4 -82 L-12 -80 L-12 -58 L-4 -56 Z" fill="${STEELD}" ${L}/>
<path d="M10 -78 L20 -79" ${hl(2.4)}/>
</g>`;

const sword = `<g>
<path d="M-6 -18 L-6 -78 L0 -89 L6 -78 L6 -18 Z" fill="#e3eaf2" ${L}/>
<path d="M0 -22 L0 -80" stroke="${STEELD}" stroke-width="2" stroke-linecap="round"/>
<path d="M-3 -26 L-3 -74" ${hl(2)}/>
<rect x="-22" y="-19" width="44" height="7" rx="3.5" fill="${G}" ${L}/>
<rect x="-4.5" y="-12" width="9" height="28" fill="#6b3a1e" ${L}/>
<path d="M-4.5 -6 L4.5 -2 M-4.5 2 L4.5 6 M-4.5 10 L4.5 14" stroke="#3d1f0e" stroke-width="1.8"/>
<circle cx="0" cy="20" r="5.5" fill="${G}" ${L}/>
<circle cx="-18" cy="-15.5" r="1.3" fill="${W}"/>
</g>`;

const wand = `<g>
<path d="M-4 20 L4 20 L3.2 -58 L-3.2 -58 Z" fill="#1f1d3a" ${L}/>
<path d="M-3.2 -58 L3.2 -58 L3 -72 Q0 -75 -3 -72 Z" fill="${W}" ${L}/>
<path d="M-1 -50 L-1.4 14" stroke="#5a5896" stroke-width="1.6" stroke-linecap="round"/>
${star5(14, -80, 9, G, L)}
<circle cx="12" cy="-82" r="1.5" fill="${W}"/>
${sparkle(-12, -78, 5, G)}
${sparkle(26, -64, 4, G)}
${sparkle(-6, -86, 2.5, G)}
</g>`;

const trophy = `<g>
<rect x="-5" y="-22" width="10" height="38" fill="${GD}" ${L}/>
<rect x="-9" y="14" width="18" height="8" rx="2" fill="#7a4520" ${L}/>
<path d="M-17 -60 Q-32 -60 -30 -48 Q-28 -38 -14 -36" fill="none" stroke="${I}" stroke-width="9" stroke-linecap="round"/>
<path d="M-17 -60 Q-32 -60 -30 -48 Q-28 -38 -14 -36" fill="none" stroke="${G}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M17 -60 Q32 -60 30 -48 Q28 -38 14 -36" fill="none" stroke="${I}" stroke-width="9" stroke-linecap="round"/>
<path d="M17 -60 Q32 -60 30 -48 Q28 -38 14 -36" fill="none" stroke="${G}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M-22 -70 L22 -70 Q22 -34 6 -26 L6 -22 L-6 -22 L-6 -26 Q-22 -34 -22 -70 Z" fill="${G}" ${L}/>
<path d="M-22 -70 L22 -70 L21 -64 L-21 -64 Z" fill="${GD}" ${T}/>
${star5(0, -48, 8, "#fff3b0", T)}
<path d="M-15 -60 Q-15 -44 -8 -36" ${hl()}/>
</g>`;

const torch = `<g>
<path d="M-4 22 L4 22 L8 -38 L-8 -38 Z" fill="${WOOD}" ${L}/>
<path d="M-1 16 L-2 -32" stroke="#e0a066" stroke-width="2" stroke-linecap="round"/>
<rect x="-11" y="-46" width="22" height="9" rx="2" fill="${WOODD}" ${L}/>
<path d="M-6 -46 L-4 -37 M2 -46 L4 -37" stroke="#6b3a1e" stroke-width="1.8"/>
<path d="M0 -47 C-18 -48 -22 -62 -16 -72 C-14 -64 -10 -64 -9 -66 C-12 -76 -4 -84 2 -90 C2 -82 8 -78 10 -74 C12 -78 12 -82 11 -85 C22 -76 24 -58 14 -50 C10 -47 5 -47 0 -47 Z" fill="#ff6a13" ${L}/>
<path d="M0 -50 C-11 -51 -13 -60 -8 -66 C-6 -62 -3 -62 -2 -64 C-4 -72 1 -76 4 -80 C5 -74 9 -71 10 -66 C14 -60 11 -51 0 -50 Z" fill="#ffd23f"/>
<path d="M1 -52 C-5 -53 -5 -58 -2 -62 C0 -58 3 -60 3 -64 C7 -60 7 -53 1 -52 Z" fill="#fff8d6"/>
<circle cx="-18" cy="-82" r="1.8" fill="#ffd23f"/>
<circle cx="18" cy="-88" r="1.5" fill="#ff6a13"/>
</g>`;

const laser = `<g>
<defs>
<filter id="zkh-laser-glow" x="-200%" y="-30%" width="500%" height="160%"><feGaussianBlur stdDeviation="3.5"/></filter>
</defs>
<rect x="-10" y="-84" width="20" height="70" rx="10" fill="#22e3ff" opacity="0.8" filter="url(#zkh-laser-glow)"/>
<rect x="-5.5" y="-81" width="11" height="67" rx="5.5" fill="#3eeaff"/>
<rect x="-2.2" y="-78" width="4.4" height="61" rx="2.2" fill="${W}"/>
<rect x="-6" y="-12" width="12" height="32" rx="2" fill="${STEEL}" ${L}/>
<path d="M-6 -2 L6 -2 M-6 4 L6 4 M-6 10 L6 10" stroke="${STEELD}" stroke-width="2"/>
<rect x="-9" y="-18" width="18" height="7" rx="2" fill="#3b3a6e" ${L}/>
<rect x="5" y="-8" width="4" height="5" rx="1" fill="#e5283c" ${T}/>
<path d="M-3 -8 L-3 16" ${hl(1.6)} opacity="0.8"/>
</g>`;

const blaster = `<g>
<defs>
<radialGradient id="zkh-blaster-glow"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#5ff3ff"/><stop offset="1" stop-color="#22e3ff" stop-opacity="0"/></radialGradient>
</defs>
<path d="M-8 -14 L8 -14 L6 14 Q0 19 -9 14 Q-12 0 -8 -14 Z" fill="#6d3fd1" ${L}/>
<path d="M-6 -4 L3 -4 M-7 4 L2 4" stroke="#4a22a3" stroke-width="2.2" stroke-linecap="round"/>
<path d="M9 -14 Q11 -3 19 -3 Q21 -3 21 -7" fill="none" ${L}/>
<path d="M-24 -26 Q-26 -36 -14 -38 L4 -42 L22 -36 L34 -32 L34 -18 L-18 -12 Q-24 -12 -24 -18 Z" fill="#8b5cf6" ${L}/>
<path d="M-10 -38 L-2 -50 L10 -50 L8 -40" fill="#6d3fd1" ${L}/>
<rect x="31" y="-31" width="9" height="12" rx="2" fill="#3b3a6e" ${L}/>
<circle cx="42" cy="-25" r="9" fill="url(#zkh-blaster-glow)"/>
<path d="M-12 -24 L22 -26" stroke="#22e3ff" stroke-width="4" stroke-linecap="round"/>
<circle cx="-16" cy="-24" r="3" fill="#22e3ff" ${T}/>
<path d="M-18 -32 Q-10 -36 2 -37" ${hl(2.4)}/>
</g>`;

// Kalashnikov: pistol grip at the origin, barrel to +x, wooden stock to −x, curved magazine.
const AKM = "#3b3f4a";
const AKW = "#b5652a";
const ak = `<g>
<path d="M-14 -27 L-48 -23 Q-56 -22 -56 -14 L-56 -6 Q-56 -2 -50 -3 L-14 -15 Z" fill="${AKW}" ${L}/>
<path d="M-46 -19 L-20 -22" stroke="#e0965a" stroke-width="2" stroke-linecap="round"/>
<path d="M-6 -16 L5 -16 L3 6 Q-3 10 -9 5 Z" fill="${WOODD}" ${L}/>
<path d="M3 -16 Q4 -7 11 -9" fill="none" ${T}/>
<path d="M9 -17 L20 -17 Q23 -2 32 10 L22 16 Q12 2 9 -17 Z" fill="#c2541a" ${L}/>
<path d="M14 -12 Q17 0 24 9" stroke="#e57a3a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<rect x="-17" y="-31" width="37" height="15" rx="2" fill="${AKM}" ${L}/>
<rect x="44" y="-27" width="22" height="5" fill="${AKM}" ${L}/>
<rect x="64" y="-28.5" width="7" height="8" rx="1.5" fill="${AKM}" ${L}/>
<path d="M58 -27 L58 -35" ${L}/>
<rect x="18" y="-35" width="28" height="5" rx="2" fill="${AKM}" ${L}/>
<rect x="18" y="-30" width="27" height="11" rx="4" fill="${AKW}" ${L}/>
<path d="M22 -25 L41 -25" stroke="#e0965a" stroke-width="2" stroke-linecap="round"/>
<path d="M-10 -33 L-10 -36 L-4 -36 L-4 -33" fill="none" ${T}/>
<path d="M-13 -27 L14 -27" ${hl(2)} opacity="0.55"/>
</g>`;

export const HAND_ITEMS: Record<string, string> = {
  "hand-ak": ak,
  "hand-icecream": icecream,
  "hand-balloon": balloon,
  "hand-pencil": pencil,
  "hand-book": book,
  "hand-pizza": pizza,
  "hand-flag": flag,
  "hand-phone": phone,
  "hand-umbrella": umbrella,
  "hand-mic": mic,
  "hand-hammer": hammer,
  "hand-laptop": laptop,
  "hand-water-gun": waterGun,
  "hand-guitar": guitar,
  "hand-axe": axe,
  "hand-sword": sword,
  "hand-wand": wand,
  "hand-trophy": trophy,
  "hand-torch": torch,
  "hand-laser": laser,
  "hand-blaster": blaster,
};
