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

// A signed-in user, or "anon" for things anyone may see, signed in or not.
type RLSClaims = { sub: string } | { role: "anon" };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Scoped client — runs a callback with RLS enforced for a specific user, or for
// a visitor without an account.
// `set_config(..., true)` and `set local role` are transaction-scoped, so
// they are discarded automatically when the transaction ends.
export async function withRLS<T>(
  claims: RLSClaims,
  callback: (tx: RLSTransaction) => Promise<T>,
): Promise<T> {
  const sub = "sub" in claims ? claims.sub : null;
  const role = sub === null ? "anon" : "authenticated";

  // The id goes into the SQL text below, so only accept an actual UUID.
  if (sub !== null && !UUID.test(sub)) throw new Error("Invalid user id.");
  const jwtClaims = JSON.stringify(sub === null ? { role } : { sub, role });

  return db.transaction(async (tx) => {
    // One statement without parameters, because every statement (and every one
    // with parameters, twice) costs a full round trip to the database. It must
    // finish before the callback starts, or a query could run without RLS.
    await tx.execute(
      sql.raw(
        `select set_config('request.jwt.claims', '${jwtClaims}', true), ` +
          `set_config('request.jwt.claim.sub', '${sub ?? ""}', true), ` +
          `set_config('role', '${role}', true)`,
      ),
    );
    return callback(tx);
  });
}
