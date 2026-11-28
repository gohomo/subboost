import { getDb } from "./db";

export async function getAllowUnsafeSubscriptionSources(): Promise<boolean> {
  const admin = await getDb().orm.public.LocalAdmin
    .select("allowUnsafeSubscriptionSources")
    .first();

  return admin?.allowUnsafeSubscriptionSources ?? false;
}
