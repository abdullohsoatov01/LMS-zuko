import type { MascotFace, MascotPose } from "./mascot";

/** Zuko stickers for the chat: a pose and a face of the mascot, sent as ⟦sticker:pose.face⟧. */
export const CHAT_STICKERS: { id: string; pose: MascotPose; face: MascotFace; label: string }[] = [
  { id: "sit.happy", pose: "sit", face: "happy", label: "Salom!" },
  { id: "dance.love", pose: "dance", face: "love", label: "Yaxshi ko'raman" },
  { id: "jump.wow", pose: "jump", face: "wow", label: "Voy!" },
  { id: "lie.sleep", pose: "lie", face: "sleep", label: "Charchadim" },
  { id: "sit.think", pose: "sit", face: "think", label: "O'ylayapman" },
  { id: "dance.cool", pose: "dance", face: "cool", label: "Zo'r!" },
  { id: "jump.happy", pose: "jump", face: "happy", label: "Hurra!" },
  { id: "lie.proud", pose: "lie", face: "proud", label: "Mag'rur" },
  { id: "sit.kind", pose: "sit", face: "kind", label: "Rahmat" },
  { id: "head.love", pose: "head", face: "love", label: "❤️" },
  { id: "head.wow", pose: "head", face: "wow", label: "Hayron" },
  { id: "head.cool", pose: "head", face: "cool", label: "Ajoyib" },
  { id: "head.think", pose: "head", face: "think", label: "Hmm…" },
  { id: "dance.happy", pose: "dance", face: "happy", label: "Bayram!" },
  { id: "jump.love", pose: "jump", face: "love", label: "Baxtliman" },
  { id: "lie.kind", pose: "lie", face: "kind", label: "Dam olyapman" },
];

export function stickerById(id: string) {
  return CHAT_STICKERS.find((s) => s.id === id) ?? null;
}
