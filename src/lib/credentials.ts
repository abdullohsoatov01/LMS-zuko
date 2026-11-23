import { randomInt } from "crypto";

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y",
  к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f",
  х: "x", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya",
  ў: "o", қ: "q", ғ: "g", ҳ: "h",
};

function toAscii(text: string) {
  return text
    .toLowerCase()
    .split("")
    .map((ch) => CYRILLIC[ch] ?? ch)
    .join("")
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "");
}

/** "Aziz Karimov" → "aziz.k" */
export function usernameBase(fullName: string) {
  const parts = fullName.trim().split(/\s+/).map(toAscii).filter(Boolean);
  if (parts.length === 0) return "oquvchi";
  const first = parts[0].slice(0, 16);
  return parts[1] ? `${first}.${parts[1][0]}` : first;
}

export const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;

/** Every student starts with the same password; the teacher can change it later. */
export const DEFAULT_PASSWORD = "1234";

/** "90 123 45 67" or "+998901234567" → "+998901234567"; empty → null; anything else → false. */
export function normalizePhone(raw: string): string | null | false {
  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.length === 12 && digits.startsWith("998")) digits = digits.slice(3);
  return digits.length === 9 ? `+998${digits}` : false;
}

/** A student's login is their phone number without +998: "+998901234567" → "901234567". */
export function phoneLogin(phone: string) {
  return phone.replace(/^\+998/, "");
}

/**
 * What the login form looks up. A typed phone in any shape ("+998 90 123-45-67", "901234567")
 * becomes the 9-digit login; anything else is a normal lower-case username.
 */
export function loginKey(raw: string) {
  const text = raw.trim().toLowerCase();
  if (/^[\d\s()+-]+$/.test(text)) {
    const phone = normalizePhone(text);
    if (phone) return phoneLogin(phone);
  }
  return text;
}

const WORDS = [
  "olma", "anor", "quyosh", "yulduz", "bulut", "daryo", "kitob", "robot", "lola", "tulpor",
  "burgut", "kamalak", "sher", "oy", "tog", "dengiz", "gilos", "uzum", "qalam", "raketa",
];

/** Easy to type for kids: "robotlola427" */
export function generatePassword() {
  const w1 = WORDS[randomInt(WORDS.length)];
  const w2 = WORDS[randomInt(WORDS.length)];
  return `${w1}${w2}${randomInt(100, 1000)}`;
}
