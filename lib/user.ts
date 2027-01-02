import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { withRLS } from "@/lib/db";
import { profilesTable, type SelectProfile } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";
import { getInitials } from "@/lib/utils";
import { usernameSchema } from "@/lib/validation";

// Everything in here is visible to anyone, so never add private details.
export type Profile = {
  name: string;
  username: string;
  bio: string | null;
  initials: string;
  joinedLabel: string;
};

export type CurrentUser = Profile & { id: string };

function toProfile(row: SelectProfile): Profile {
  const joined = row.createdAt.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  const name = row.name || row.username;

  return {
    name,
    username: row.username,
    bio: row.bio,
    initials: getInitials(name),
    joinedLabel: `here since ${joined}`.toLowerCase(),
  };
}

const getClaims = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return error || !data?.claims?.sub ? null : data.claims;
});

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const claims = await getClaims();
  if (!claims) return null;

  const [row] = await withRLS({ sub: claims.sub }, (tx) =>
    tx
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.id, claims.sub))
      .limit(1),
  );
  // Signing up creates the profile, so it is only missing for an account that
  // was deleted while its session is still around.
  return row ? { id: row.id, ...toProfile(row) } : null;
});

// Someone's public profile, or null if nobody has that username. Looked up as a
// signed-out visitor, so it can't return more than everyone is allowed to see.
export const getPublicProfile = cache(
  async (username: string): Promise<Profile | null> => {
    const parsed = usernameSchema.safeParse(username);
    if (!parsed.success) return null;

    const [row] = await withRLS({ role: "anon" }, (tx) =>
      tx
        .select()
        .from(profilesTable)
        .where(eq(profilesTable.username, parsed.data))
        .limit(1),
    );
    return row ? toProfile(row) : null;
  },
);

// For pages that are only for signed-in users. The proxy already redirects
// signed-out visitors, this keeps the page safe if a route ever slips past it.
// Just the id, straight from the session. Use it to start loading a user's data
// without first waiting for their profile to come back from the database.
export async function requireUserId(): Promise<string> {
  const claims = await getClaims();
  if (!claims) redirect("/auth/login");
  return claims.sub;
}

export async function requireCurrentUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");
  return user;
}
