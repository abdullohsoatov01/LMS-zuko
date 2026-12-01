import { FINGER_COLOR, KEYBOARD, type Finger } from "@/lib/typing-course";

/**
 * On-screen keyboard. Every key is tinted with its finger's colour; the next key glows, and so does
 * the Shift the other hand should hold. Keys not learned yet are faded.
 */
export function Keyboard({
  next,
  shift,
  learned,
}: {
  next: string | null;
  shift: "left" | "right" | null;
  learned?: string;
}) {
  const known = learned ? new Set([...learned, " "]) : null;
  const keyClass = "relative flex h-10 items-center justify-center rounded-lg border text-sm font-semibold uppercase transition sm:h-12 sm:text-base";
  const tint = (finger: Finger, active: boolean, faded: boolean) => ({
    background: active ? FINGER_COLOR[finger] : `${FINGER_COLOR[finger]}${faded ? "14" : "33"}`,
    borderColor: active ? FINGER_COLOR[finger] : `${FINGER_COLOR[finger]}66`,
    color: active ? "#fff" : undefined,
    transform: active ? "translateY(-2px) scale(1.06)" : undefined,
    boxShadow: active ? `0 6px 16px -4px ${FINGER_COLOR[finger]}` : undefined,
    opacity: faded ? 0.45 : 1,
  });
  const shiftKey = (side: "left" | "right") => (
    <div
      className={`${keyClass} text-xs normal-case`}
      style={{ ...tint(side === "left" ? "lp" : "rp", shift === side, false), flex: 2.2 }}
    >
      Shift
    </div>
  );

  return (
    <div className="select-none space-y-1.5 rounded-2xl bg-zinc-100 p-2 sm:p-3" aria-hidden="true">
      {KEYBOARD.map((r, i) => (
        <div key={i} className="flex gap-1.5" style={{ paddingLeft: i === 0 ? 0 : `${[0, 3.5, 5, 0][i]}%` }}>
          {i === 3 && shiftKey("left")}
          {r.map((k) => {
            const active = next === k.key;
            const notYet = Boolean(known && !known.has(k.key));
            return (
              <div key={k.key} className={keyClass} style={{ ...tint(k.finger, active, notYet), flex: 1 }}>
                {k.key}
                {/* The bumps on F and J (and the other home keys) that fingers find without looking. */}
                {k.home && <span className="absolute bottom-1 h-0.5 w-3 rounded bg-current opacity-60" />}
              </div>
            );
          })}
          {i === 3 && shiftKey("right")}
        </div>
      ))}
      <div className="flex justify-center">
        <div className={keyClass} style={{ ...tint("th", next === " ", false), width: "48%" }}>
          <span className="text-xs normal-case">probel</span>
        </div>
      </div>
    </div>
  );
}

const FINGERS: { f: Finger; x: number; h: number }[] = [
  { f: "lp", x: 8, h: 34 },
  { f: "lr", x: 24, h: 44 },
  { f: "lm", x: 40, h: 50 },
  { f: "li", x: 56, h: 44 },
];

/** Two simple hands; the finger that should press now is coloured and raised. */
export function Hands({ active }: { active: Finger | null }) {
  const hand = (side: "l" | "r") => (
    <svg viewBox="0 0 120 110" className="h-24 w-28 sm:h-28 sm:w-32" style={side === "r" ? { transform: "scaleX(-1)" } : undefined}>
      {FINGERS.map(({ f, x, h }) => {
        const finger = (side + f.slice(1)) as Finger;
        const on = active === finger;
        return (
          <rect
            key={f}
            x={x}
            y={58 - h - (on ? 6 : 0)}
            width="14"
            height={h + 10}
            rx="7"
            fill={on ? FINGER_COLOR[finger] : "#fde3cf"}
            stroke={on ? FINGER_COLOR[finger] : "#e9bfa0"}
            strokeWidth="2"
          />
        );
      })}
      {/* thumb */}
      <rect
        x="78"
        y={active === "th" ? 58 : 64}
        width="34"
        height="14"
        rx="7"
        fill={active === "th" ? FINGER_COLOR.th : "#fde3cf"}
        stroke={active === "th" ? FINGER_COLOR.th : "#e9bfa0"}
        strokeWidth="2"
        transform="rotate(-25 95 70)"
      />
      <rect x="6" y="56" width="74" height="50" rx="20" fill="#fde3cf" stroke="#e9bfa0" strokeWidth="2" />
    </svg>
  );
  return (
    <div className="flex items-end justify-center gap-6">
      {hand("l")}
      {hand("r")}
    </div>
  );
}
