import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { withRLS } from "@/lib/db";
import { profilesTable } from "@/lib/db/schema";
import { createClient } from "@/lib/supabase/server";
import { getInitials } from "@/lib/utils";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  initials: string;
  handle: string;
  joinedLabel: string;
  createdAt: Date;
};

function formatJoinedLabel(createdAt: Date): string {
  const label = createdAt.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  return `here since ${label}`.toLowerCase();
}

const getClaims = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return error || !data?.claims?.sub ? null : data.claims;
});

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const claims = await getClaims();
  if (!claims) return null;

  const userId = claims.sub;
  const claimEmail = (claims.email as string | undefined) ?? "";
  const claimName = (claims.user_metadata as { name?: string } | undefined)
    ?.name;

  const [profile] = await withRLS({ sub: userId }, (tx) =>
    tx
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.id, userId))
      .limit(1),
  );

  const email = profile?.email ?? claimEmail;
  const localPart = email.split("@")[0] ?? "";
  const name = profile?.name || claimName || localPart;
  const createdAt = profile?.createdAt ?? new Date();

  return {
    id: userId,
    name,
    email,
    initials: getInitials(email),
    handle: localPart,
    joinedLabel: formatJoinedLabel(createdAt),
    createdAt,
  };
});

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
