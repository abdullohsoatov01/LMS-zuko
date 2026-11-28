import { unstable_cache, revalidateTag } from "next/cache";
import { db } from "./db";

/**
 * The center's mice/XP economy, set by the teacher on «Iqtisod sozlamalari». Stored as one JSON file in a
 * private Storage bucket (no SQL needed) and cached; saving clears the cache.
 */
export { DEFAULT_ECONOMY, ECONOMY_LIMITS, sanitizeEconomy, type Economy } from "./economy-defaults";
import { sanitizeEconomy, DEFAULT_ECONOMY, type Economy } from "./economy-defaults";

const BUCKET = "config";
const FILE = "economy.json";

const read = unstable_cache(
  async (): Promise<Economy> => {
    try {
      const { data } = await db().storage.from(BUCKET).download(FILE);
      if (!data) return DEFAULT_ECONOMY;
      return sanitizeEconomy(JSON.parse(await data.text()));
    } catch {
      return DEFAULT_ECONOMY;
    }
  },
  ["economy-v1"],
  { tags: ["economy"], revalidate: 3600 },
);

export async function getEconomy(): Promise<Economy> {
  return read();
}

export async function saveEconomy(e: Economy) {
  const { data: bucket } = await db().storage.getBucket(BUCKET);
  if (!bucket) await db().storage.createBucket(BUCKET, { public: false });
  const { error } = await db()
    .storage.from(BUCKET)
    .upload(FILE, new Blob([JSON.stringify(e, null, 2)], { type: "application/json" }), { upsert: true, contentType: "application/json" });
  if (error) throw new Error(error.message);
  revalidateTag("economy");
}
