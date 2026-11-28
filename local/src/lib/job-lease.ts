import { randomUUID } from "node:crypto";
import { getDb } from "./db";

export type LocalJobLease = {
  name: string;
  ownerToken: string;
  expiresAt: Date;
};

export class JobLeaseLostError extends Error {
  constructor(name: string) {
    super(`Local job lease lost: ${name}`);
    this.name = "JobLeaseLostError";
  }
}

export async function acquireLocalJobLease(params: {
  name: string;
  leaseMs: number;
  now?: Date;
}): Promise<LocalJobLease | null> {
  const now = params.now ?? new Date();
  const ownerToken = randomUUID();
  const expiresAt = new Date(now.getTime() + params.leaseMs);
  const db = getDb();
  const plan = db.raw.sql`
    INSERT INTO "JobLeaseLock" ("name", "ownerToken", "expiresAt", "updatedAt")
    VALUES (${params.name}, ${ownerToken}, ${expiresAt.toISOString()}::timestamp, ${now.toISOString()}::timestamp)
    ON CONFLICT ("name") DO UPDATE
    SET "ownerToken" = EXCLUDED."ownerToken",
        "expiresAt" = EXCLUDED."expiresAt",
        "updatedAt" = EXCLUDED."updatedAt"
    WHERE "JobLeaseLock"."expiresAt" <= ${now.toISOString()}::timestamp
    RETURNING "name", "ownerToken", "expiresAt"
  `.returnsRow({ name: "pg/text@1", ownerToken: "pg/text@1", expiresAt: "pg/timestamp-date@1" });
  const rows = await db.query(plan.build());
  return rows[0] ?? null;
}

export async function renewLocalJobLease(
  lease: LocalJobLease,
  leaseMs: number,
  now = new Date()
): Promise<boolean> {
  const expiresAt = new Date(now.getTime() + leaseMs);
  const db = getDb();
  const result = await db.execute(db.raw.sql`
    UPDATE "JobLeaseLock"
    SET "expiresAt" = ${expiresAt.toISOString()}::timestamp, "updatedAt" = ${now.toISOString()}::timestamp
    WHERE "name" = ${lease.name}
      AND "ownerToken" = ${lease.ownerToken}
      AND "expiresAt" > ${now.toISOString()}::timestamp
  `.affectedCount().build());
  const count = result.affectedRows;
  if (count === 1) lease.expiresAt = expiresAt;
  return count === 1;
}

export async function releaseLocalJobLease(lease: LocalJobLease): Promise<void> {
  const db = getDb();
  await db.execute(db.raw.sql`
    DELETE FROM "JobLeaseLock"
    WHERE "name" = ${lease.name} AND "ownerToken" = ${lease.ownerToken}
  `.affectedCount().build());
}

export function startLocalJobLeaseHeartbeat(params: {
  lease: LocalJobLease;
  leaseMs: number;
  intervalMs: number;
}): { assertOwned: () => Promise<void>; stop: () => Promise<void> } {
  let stopped = false;
  let lost = false;
  let pending: Promise<void> = Promise.resolve();

  const renew = async () => {
    if (stopped) return;
    if (lost || !(await renewLocalJobLease(params.lease, params.leaseMs))) {
      lost = true;
      throw new JobLeaseLostError(params.lease.name);
    }
  };
  const enqueue = () => {
    const next = pending.then(renew);
    pending = next.catch(() => undefined);
    return next;
  };
  const timer = setInterval(() => {
    void enqueue().catch(() => undefined);
  }, params.intervalMs);
  timer.unref?.();

  return {
    assertOwned: async () => {
      if (stopped || lost) throw new JobLeaseLostError(params.lease.name);
      await enqueue();
    },
    stop: async () => {
      stopped = true;
      clearInterval(timer);
      await pending;
    },
  };
}
