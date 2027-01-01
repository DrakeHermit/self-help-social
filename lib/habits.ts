import { cache } from "react";
import { and, asc, desc, eq, sql } from "drizzle-orm";

import { type HabitFolder } from "@/components/profile/HabitFolderCard";
import { type ProfileStatsProps } from "@/components/profile/ProfileStats";
import { withRLS } from "@/lib/db";
import { habitEntries, habits, journalEntries } from "@/lib/db/schema";
import { dateInTimeZone, dayNumber, relativeDayLabel } from "@/lib/dates";
import {
  iconForName,
  tintForId,
  type HabitIcon,
  type HabitTint,
} from "@/lib/habit-looks";
import { type NoteFormat } from "@/lib/rich-text";
import { sanitizeNoteHtml } from "@/lib/sanitize";

export const getHabitFolders = cache(
  async (userId: string, today: string): Promise<HabitFolder[]> => {
    const rows = await withRLS({ sub: userId }, (tx) =>
      tx
        .select({
          id: habits.id,
          name: habits.name,
          icon: habits.icon,
          tint: habits.tint,
          entryCount: sql<number>`count(distinct ${habitEntries.date})`.mapWith(
            Number,
          ),
          lastEntryDate: sql<string | null>`max(${habitEntries.date})`,
        })
        .from(habits)
        .leftJoin(
          habitEntries,
          and(
            eq(habitEntries.habitId, habits.id),
            eq(habitEntries.completed, true),
          ),
        )
        .where(eq(habits.userId, userId))
        .groupBy(habits.id)
        .orderBy(asc(habits.createdAt)),
    );

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      icon: row.icon ?? iconForName(row.name),
      tint: row.tint ?? tintForId(row.id),
      entryCount: row.entryCount,
      lastEntryLabel: row.lastEntryDate
        ? relativeDayLabel(row.lastEntryDate, today)
        : null,
    }));
  },
);

// One point per completed habit per day, plus one point for any day with at
// least one journal entry. Covers every year, since streaks can span them.
export const getDailyEntryCounts = cache(
  async (userId: string, timeZone: string): Promise<Map<string, number>> => {
    // Separate calls so the two queries run side by side.
    const [habitRows, journalRows] = await Promise.all([
      withRLS({ sub: userId }, (tx) =>
        tx
          .select({
            date: habitEntries.date,
            count: sql<number>`count(distinct ${habitEntries.habitId})`.mapWith(
              Number,
            ),
          })
          .from(habitEntries)
          .innerJoin(habits, eq(habitEntries.habitId, habits.id))
          .where(
            and(eq(habits.userId, userId), eq(habitEntries.completed, true)),
          )
          .groupBy(habitEntries.date),
      ),
      withRLS({ sub: userId }, (tx) =>
        tx
          .select({ createdAt: journalEntries.createdAt })
          .from(journalEntries)
          .where(eq(journalEntries.userId, userId)),
      ),
    ]);

    const counts = new Map(habitRows.map((row) => [row.date, row.count]));

    // Bucketed in the user's timezone so the day matches the journal cards.
    const journalDays = new Set(
      journalRows.map((row) => dateInTimeZone(row.createdAt, timeZone)),
    );
    for (const day of journalDays) {
      counts.set(day, (counts.get(day) ?? 0) + 1);
    }

    return counts;
  },
);

export type HabitNote = {
  id: string;
  date: string;
  // null for a plain check-in that was ticked off without writing anything.
  note: string | null;
  format: NoteFormat;
};

export type HabitDetail = {
  id: string;
  name: string;
  description: string | null;
  icon: HabitIcon;
  tint: HabitTint;
  notes: HabitNote[];
  entryCount: number;
  currentStreak: number;
  longestStreak: number;
};

export const getHabitDetail = cache(
  async (
    userId: string,
    habitId: string,
    today: string,
  ): Promise<HabitDetail | null> => {
    const found = await withRLS({ sub: userId }, async (tx) => {
      const [habit] = await tx
        .select({
          id: habits.id,
          name: habits.name,
          description: habits.description,
          icon: habits.icon,
          tint: habits.tint,
        })
        .from(habits)
        .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
        .limit(1);

      if (!habit) return null;

      const entries = await tx
        .select({
          id: habitEntries.id,
          date: habitEntries.date,
          completed: habitEntries.completed,
          note: habitEntries.note,
          noteFormat: habitEntries.noteFormat,
        })
        .from(habitEntries)
        .where(eq(habitEntries.habitId, habit.id))
        .orderBy(desc(habitEntries.date), desc(habitEntries.createdAt));

      return { habit, entries };
    });

    if (!found) return null;
    const { habit, entries } = found;

    const notes: HabitNote[] = [];
    const logged = new Set<string>();
    for (const entry of entries) {
      const raw = entry.note?.trim() || null;
      if (raw || entry.completed) {
        // Sanitize again on read: rows can also be written straight through
        // the Supabase API, which skips the server action.
        const note =
          raw && entry.noteFormat === "html" ? sanitizeNoteHtml(raw) : raw;
        notes.push({
          id: entry.id,
          date: entry.date,
          note,
          format: entry.noteFormat,
        });
      }
      if (entry.completed) logged.add(entry.date);
    }

    const { current, longest } = streaks([...logged], today);

    return {
      id: habit.id,
      name: habit.name,
      description: habit.description,
      icon: habit.icon ?? iconForName(habit.name),
      tint: habit.tint ?? tintForId(habit.id),
      notes,
      entryCount: logged.size,
      currentStreak: current,
      longestStreak: longest,
    };
  },
);

function streaks(
  activeDays: string[],
  today: string,
): {
  current: number;
  longest: number;
} {
  const days = activeDays.map(dayNumber).sort((a, b) => a - b);
  if (days.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    run = days[i] - days[i - 1] === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  const last = days[days.length - 1];
  const current = dayNumber(today) - last <= 1 ? run : 0;

  return { current, longest };
}

// Streaks look at all history so they carry over New Year; "active days" is
// about the current year only.
export const getHabitStats = cache(
  async (
    userId: string,
    today: string,
    timeZone: string,
  ): Promise<ProfileStatsProps> => {
    const counts = await getDailyEntryCounts(userId, timeZone);
    const active = [...counts.keys()];
    const { current, longest } = streaks(active, today);
    const year = today.slice(0, 4);

    return {
      currentStreak: current,
      longestStreak: longest,
      activeDays: active.filter((date) => date.startsWith(year)).length,
      totalDays: dayNumber(today) - dayNumber(`${year}-01-01`) + 1,
      heldBy: 0,
    };
  },
);
