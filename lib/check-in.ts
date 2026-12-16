import { randomUUID } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";

import { UserError } from "@/lib/action-result";
import { withRLS } from "@/lib/db";
import { habitEntries, habits } from "@/lib/db/schema";

export type CheckInOption = {
  id: string;
  name: string;
  doneToday: boolean;
};

export type CheckInInput = {
  habitId: string;
  done: boolean;
  note: string | null;
};

// Every habit the user can check in to, flagged if it's already done today.
export async function listCheckInOptions(
  userId: string,
  today: string,
): Promise<CheckInOption[]> {
  return withRLS({ sub: userId }, async (tx) => {
    const rows = await tx
      .select({
        id: habits.id,
        name: habits.name,
        doneEntryId: habitEntries.id,
      })
      .from(habits)
      .leftJoin(
        habitEntries,
        and(
          eq(habitEntries.habitId, habits.id),
          eq(habitEntries.date, today),
          eq(habitEntries.completed, true),
        ),
      )
      .where(eq(habits.userId, userId))
      .orderBy(asc(habits.createdAt));

    const byId = new Map<string, CheckInOption>();
    for (const row of rows) {
      const existing = byId.get(row.id);
      byId.set(row.id, {
        id: row.id,
        name: row.name,
        doneToday: !!existing?.doneToday || row.doneEntryId !== null,
      });
    }
    return [...byId.values()];
  });
}

// Records today's check-in for a habit. "Today" is decided on the server, like
// everywhere else in the app, so it can't be backdated from the client.
export async function recordCheckIn(
  userId: string,
  input: CheckInInput,
  today: string,
): Promise<void> {
  await withRLS({ sub: userId }, async (tx) => {
    const [habit] = await tx
      .select({ id: habits.id })
      .from(habits)
      .where(and(eq(habits.id, input.habitId), eq(habits.userId, userId)))
      .limit(1);
    if (!habit) throw new UserError("Habit not found.");

    if (input.done && input.note === null) {
      const [existing] = await tx
        .select({ id: habitEntries.id })
        .from(habitEntries)
        .where(
          and(
            eq(habitEntries.habitId, input.habitId),
            eq(habitEntries.date, today),
            eq(habitEntries.completed, true),
          ),
        )
        .limit(1);
      if (existing) throw new UserError("Already checked in today.");
    }

    await tx.insert(habitEntries).values({
      id: randomUUID(),
      habitId: input.habitId,
      date: today,
      completed: input.done,
      note: input.note,
      noteFormat: "html",
    });
  });
}
