import { db } from "./db";

/**
 * Gift pictures live in a public Storage bucket, one file per reward named by its id. No table
 * column is needed: a page lists the bucket once to know which rewards have a picture.
 */
export const REWARDS_BUCKET = "rewards";
export const MAX_REWARD_IMAGE_MB = 3;

let bucketReady = false;

/** Creates the public bucket the first time it is needed. */
export async function ensureRewardsBucket() {
  if (bucketReady) return;
  const { data } = await db().storage.getBucket(REWARDS_BUCKET);
  if (!data) {
    await db().storage.createBucket(REWARDS_BUCKET, {
      public: true,
      fileSizeLimit: MAX_REWARD_IMAGE_MB * 1024 * 1024,
      allowedMimeTypes: ["image/webp", "image/jpeg", "image/png", "image/gif"],
    });
  }
  bucketReady = true;
}

/** reward id → public picture URL (with a version so a replaced picture shows at once). */
export async function rewardImages(): Promise<Map<string, string>> {
  const { data, error } = await db().storage.from(REWARDS_BUCKET).list("", { limit: 1000 });
  if (error || !data) return new Map();
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${REWARDS_BUCKET}`;
  return new Map(
    data
      .filter((f) => f.id)
      .map((f) => [f.name, `${base}/${f.name}?v=${encodeURIComponent(f.updated_at ?? f.created_at ?? "")}`]),
  );
}
