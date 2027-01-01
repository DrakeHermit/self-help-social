import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { sql } from "drizzle-orm";

const connectionString = process.env.DATABASE_URL!;

const globalForDb = globalThis as unknown as {
  sql: ReturnType<typeof postgres> | undefined;
};

const client =
  globalForDb.sql ??
  postgres(connectionString, {
    // Lets a page run its queries side by side instead of one after another.
    max: 5,
    // Opening a connection is slow, so keep it around between page visits.
    idle_timeout: 60 * 5,
    connect_timeout: 10,
    prepare: false,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.sql = client;
}

// Bypasses RLS — table owner connection. Only for trusted admin/background work.
export const db = drizzle({ client });

export type RLSTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

const RLS_ROLES = ["authenticated", "anon"] as const;
type RLSRole = (typeof RLS_ROLES)[number];

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Scoped client — runs a callback with RLS enforced for a specific user.
// `set_config(..., true)` and `set local role` are transaction-scoped, so
// they are discarded automatically when the transaction ends.
export async function withRLS<T>(
  claims: { sub: string; role?: RLSRole },
  callback: (tx: RLSTransaction) => Promise<T>,
): Promise<T> {
  const role = claims.role ?? "authenticated";
  if (!RLS_ROLES.includes(role)) {
    throw new Error(`Unsupported RLS role: ${role}`);
  }

  // The id goes into the SQL text below, so only accept an actual UUID.
  if (!UUID.test(claims.sub)) throw new Error("Invalid user id.");
  const jwtClaims = JSON.stringify({ sub: claims.sub, role });

  return db.transaction(async (tx) => {
    // One statement without parameters, because every statement (and every one
    // with parameters, twice) costs a full round trip to the database. It must
    // finish before the callback starts, or a query could run without RLS.
    await tx.execute(
      sql.raw(
        `select set_config('request.jwt.claims', '${jwtClaims}', true), ` +
          `set_config('request.jwt.claim.sub', '${claims.sub}', true), ` +
          `set_config('role', '${role}', true)`,
      ),
    );
    return callback(tx);
  });
}
