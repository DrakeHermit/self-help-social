"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { runAction, UserError, type ActionResult } from "@/lib/action-result";
import { withRLS } from "@/lib/db";
import { profilesTable } from "@/lib/db/schema";
import { getCurrentUser, type Profile } from "@/lib/user";
import { parseInput, updateProfileSchema } from "@/lib/validation";

export type ProfileFormValues = Pick<Profile, "name" | "username"> & {
  bio: string;
};

export async function updateProfile(
  values: ProfileFormValues,
): Promise<ActionResult> {
  return runAction(async () => {
    const user = await getCurrentUser();
    if (!user) throw new UserError("You need to be signed in to do that.");
    const input = parseInput(updateProfileSchema, values);

    try {
      await withRLS({ sub: user.id }, (tx) =>
        tx.update(profilesTable).set(input).where(eq(profilesTable.id, user.id)),
      );
    } catch (error) {
      if (isDuplicate(error)) {
        throw new UserError("That username is taken. Try another one?");
      }
      throw error;
    }

    // The name and initials are also in the navigation of every page.
    revalidatePath("/", "layout");
  });
}

// Letting the database decide, instead of checking first, also covers two
// people picking the same username at the same moment.
function isDuplicate(error: unknown): boolean {
  const cause = error instanceof Error ? error.cause : null;
  return (cause as { code?: string } | null)?.code === "23505";
}
