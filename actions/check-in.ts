"use server";

import { revalidatePath } from "next/cache";

import { runAction, UserError, type ActionResult } from "@/lib/action-result";
import {
  listCheckInOptions,
  recordCheckIn,
  type CheckInOption,
} from "@/lib/check-in";
import { getToday } from "@/lib/timezone";
import { getCurrentUser } from "@/lib/user";
import { checkInSchema, parseInput } from "@/lib/validation";

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new UserError("You need to be signed in.");
  return user;
}

export async function loadCheckInOptions(): Promise<
  ActionResult<CheckInOption[]>
> {
  return runAction(async () => {
    const user = await requireUser();
    return listCheckInOptions(user.id, await getToday());
  });
}

export async function checkIn(
  habitId: string,
  done: boolean,
  note: string,
): Promise<ActionResult> {
  return runAction(async () => {
    const user = await requireUser();
    const input = parseInput(checkInSchema, { habitId, done, note });

    await recordCheckIn(user.id, input, await getToday());

    revalidatePath("/profile");
    revalidatePath(`/profile/${input.habitId}`);
  });
}
