"use server";

import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

type Subscription = { endpoint: string; keys: { p256dh: string; auth: string } };

export async function savePushSubscription(sub: Subscription) {
  const user = await requireUser();
  if (!/^https:\/\//.test(sub?.endpoint ?? "") || !sub.keys?.p256dh || !sub.keys?.auth) throw new Error("Bad subscription");
  await db()
    .from("push_subscriptions")
    .upsert(
      { endpoint: sub.endpoint, user_id: user.id, p256dh: sub.keys.p256dh, auth: sub.keys.auth },
      { onConflict: "endpoint" },
    );
}

export async function removePushSubscription(endpoint: string) {
  const user = await requireUser();
  await db().from("push_subscriptions").delete().eq("endpoint", endpoint).eq("user_id", user.id);
}
