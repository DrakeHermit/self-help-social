"use server";

import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { type HabitFormValues } from "@/components/profile/HabitForm";
import { runAction, UserError, type ActionResult } from "@/lib/action-result";
import { withRLS, type RLSTransaction } from "@/lib/db";
import { habitEntries, habits } from "@/lib/db/schema";
import { dayNumber } from "@/lib/dates";
import { getToday } from "@/lib/timezone";
import { getCurrentUser } from "@/lib/user";
import {
  addHabitNoteSchema,
  createHabitSchema,
  deleteHabitNoteSchema,
  deleteHabitSchema,
  parseInput,
  updateHabitNoteSchema,
  updateHabitSchema,
} from "@/lib/validation";

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new UserError("You need to be signed in.");
  return user;
}

// RLS already scopes these queries to the signed-in user; the explicit
// ownership checks give a clear "not found" error instead of a silent no-op.
async function requireOwnedHabit(
  tx: RLSTransaction,
  userId: string,
  habitId: string,
): Promise<string> {
  const [habit] = await tx
    .select({ id: habits.id })
    .from(habits)
    .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
    .limit(1);

  if (!habit) throw new UserError("Habit not found.");
  return habit.id;
}

export async function createHabit(
  values: HabitFormValues,
): Promise<ActionResult<string>> {
  return runAction(async () => {
    const user = await requireUser();
    const input = parseInput(createHabitSchema, values);

    const [habit] = await withRLS({ sub: user.id }, (tx) =>
      tx
        .insert(habits)
        .values({
          id: randomUUID(),
          userId: user.id,
          name: input.name,
          description: input.description,
          icon: input.icon,
          tint: input.tint,
        })
        .returning({ id: habits.id }),
    );

    revalidatePath("/profile");
    return habit.id;
  });
}

export async function updateHabit(
  habitId: string,
  values: HabitFormValues,
): Promise<ActionResult> {
  return runAction(async () => {
    const user = await requireUser();
    const { habitId: id, ...changes } = parseInput(updateHabitSchema, {
      ...values,
      habitId,
    });

    await withRLS({ sub: user.id }, async (tx) => {
      await requireOwnedHabit(tx, user.id, id);
      await tx
        .update(habits)
        .set({ ...changes, updatedAt: new Date() })
        .where(eq(habits.id, id));
    });

    revalidateHabit(id);
  });
}

// Its entries are deleted with it, by the foreign key's "on delete cascade".
export async function deleteHabit(habitId: string): Promise<ActionResult> {
  return runAction(async () => {
    const user = await requireUser();
    const input = parseInput(deleteHabitSchema, { habitId });

    await withRLS({ sub: user.id }, async (tx) => {
      await requireOwnedHabit(tx, user.id, input.habitId);
      await tx.delete(habits).where(eq(habits.id, input.habitId));
    });

    revalidatePath("/profile");
    // The page this was called from no longer exists.
    redirect("/profile");
  });
}

async function requireOwnedEntry(
  tx: RLSTransaction,
  userId: string,
  entryId: string,
): Promise<string> {
  const [entry] = await tx
    .select({ habitId: habitEntries.habitId })
    .from(habitEntries)
    .innerJoin(habits, eq(habitEntries.habitId, habits.id))
    .where(and(eq(habitEntries.id, entryId), eq(habits.userId, userId)))
    .limit(1);

  if (!entry?.habitId) throw new UserError("Entry not found.");
  return entry.habitId;
}

function revalidateHabit(habitId: string) {
  revalidatePath(`/profile/${habitId}`);
  revalidatePath("/profile");
}

export async function addHabitNote(
  habitId: string,
  date: string,
  note: string,
): Promise<ActionResult> {
  return runAction(async () => {
    const user = await requireUser();
    const input = parseInput(addHabitNoteSchema, { habitId, date, note });

    if (dayNumber(input.date) > dayNumber(await getToday())) {
      throw new UserError("You can't write ahead of today.");
    }

    await withRLS({ sub: user.id }, async (tx) => {
      await requireOwnedHabit(tx, user.id, input.habitId);
      await tx.insert(habitEntries).values({
        id: randomUUID(),
        habitId: input.habitId,
        date: input.date,
        note: input.note,
        noteFormat: "html",
        completed: true,
      });
    });

    revalidateHabit(input.habitId);
  });
}

export async function updateHabitNote(
  entryId: string,
  note: string,
): Promise<ActionResult> {
  return runAction(async () => {
    const user = await requireUser();
    const input = parseInput(updateHabitNoteSchema, { entryId, note });

    const habitId = await withRLS({ sub: user.id }, async (tx) => {
      const habitId = await requireOwnedEntry(tx, user.id, input.entryId);
      await tx
        .update(habitEntries)
        .set({ note: input.note, noteFormat: "html", updatedAt: new Date() })
        .where(eq(habitEntries.id, input.entryId));
      return habitId;
    });

    revalidateHabit(habitId);
  });
}

export async function deleteHabitNote(
  entryId: string,
): Promise<ActionResult> {
  return runAction(async () => {
    const user = await requireUser();
    const input = parseInput(deleteHabitNoteSchema, { entryId });

    const habitId = await withRLS({ sub: user.id }, async (tx) => {
      const habitId = await requireOwnedEntry(tx, user.id, input.entryId);
      await tx.delete(habitEntries).where(eq(habitEntries.id, input.entryId));
      return habitId;
    });

    revalidateHabit(habitId);
  });
}
