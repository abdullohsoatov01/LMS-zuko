import { db } from "./db";

/**
 * Payment receipts parents send to the bot: a photo plus a small JSON sidecar in a private Storage
 * bucket. pending/ until the teacher decides, then moved to done/ or rejected/. No table needed.
 */
export const RECEIPTS_BUCKET = "receipts";

export type ReceiptMeta = {
  key: string;
  chatId: number;
  /** Children linked to the chat when it was sent; the teacher picks one if there are several. */
  students: { id: string; name: string; classId: string | null }[];
  caption: string;
  sentAt: string;
  ext: string;
};

let ready = false;
async function ensureBucket() {
  if (ready) return;
  const { data } = await db().storage.getBucket(RECEIPTS_BUCKET);
  if (!data) await db().storage.createBucket(RECEIPTS_BUCKET, { public: false, fileSizeLimit: 10 * 1024 * 1024 });
  ready = true;
}

export async function saveReceipt(meta: Omit<ReceiptMeta, "key" | "sentAt">, file: ArrayBuffer, contentType: string) {
  await ensureBucket();
  const key = `${Date.now()}-${Math.abs(meta.chatId)}`;
  const full: ReceiptMeta = { ...meta, key, sentAt: new Date().toISOString() };
  const store = db().storage.from(RECEIPTS_BUCKET);
  const img = await store.upload(`pending/${key}.${meta.ext}`, file, { contentType, upsert: true });
  if (img.error) throw img.error;
  const json = await store.upload(`pending/${key}.json`, JSON.stringify(full), { contentType: "application/json", upsert: true });
  if (json.error) throw json.error;
  return full;
}

/** Pending receipts with a temporary image link, newest first. */
export async function pendingReceipts(): Promise<(ReceiptMeta & { imageUrl: string | null })[]> {
  await ensureBucket();
  const store = db().storage.from(RECEIPTS_BUCKET);
  const { data } = await store.list("pending", { limit: 200, sortBy: { column: "name", order: "desc" } });
  const metas = await Promise.all(
    (data ?? [])
      .filter((f) => f.name.endsWith(".json"))
      .map(async (f) => {
        const { data: blob } = await store.download(`pending/${f.name}`);
        return blob ? (JSON.parse(await blob.text()) as ReceiptMeta) : null;
      }),
  );
  const list = metas.filter((m): m is ReceiptMeta => m !== null);
  const { data: urls } = list.length
    ? await store.createSignedUrls(list.map((m) => `pending/${m.key}.${m.ext}`), 60 * 60)
    : { data: [] };
  return list
    .map((m, i) => ({ ...m, imageUrl: urls?.[i]?.signedUrl ?? null }))
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt));
}

export async function readReceipt(key: string): Promise<ReceiptMeta | null> {
  if (!/^\d+-\d+$/.test(key)) return null;
  const { data } = await db().storage.from(RECEIPTS_BUCKET).download(`pending/${key}.json`);
  return data ? (JSON.parse(await data.text()) as ReceiptMeta) : null;
}

/** Moves a decided receipt out of pending/. */
export async function closeReceipt(meta: ReceiptMeta, to: "done" | "rejected") {
  const store = db().storage.from(RECEIPTS_BUCKET);
  await store.move(`pending/${meta.key}.${meta.ext}`, `${to}/${meta.key}.${meta.ext}`);
  await store.move(`pending/${meta.key}.json`, `${to}/${meta.key}.json`);
}
