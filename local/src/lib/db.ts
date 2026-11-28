// The Prisma ORM 8 database client, from the service's wired database
// dependency. The client is built lazily on first access, because Next.js
// imports route modules at build time without the runtime environment.
import { web as service } from "../../service.mjs";
import type { PostgresClient } from "@prisma/orm-postgres/runtime";
import type { Contract } from "../prisma/contract";

export type DbClient = PostgresClient<Contract>;

let cachedClient: DbClient | null = null;

export function getDb(): DbClient {
  if (!cachedClient) {
    const { db } = service.load();
    cachedClient = db.client as unknown as DbClient;
  }
  return cachedClient;
}
