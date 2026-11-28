import { getDb } from "./db";
import { readSession } from "./session";

export type CurrentAdmin = {
  id: string;
  username: string;
};

export async function getCurrentAdmin(): Promise<CurrentAdmin | null> {
  const session = await readSession();
  if (!session) return null;
  const admin = await getDb().orm.public.LocalAdmin
    .select("id", "username")
    .first({ id: session.adminId });
  return admin;
}

export async function isSetupRequired(): Promise<boolean> {
  const totals = await getDb().orm.public.LocalAdmin.aggregate((aggregate) => ({
    total: aggregate.count(),
  }));
  return totals.total === 0;
}
