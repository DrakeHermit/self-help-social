import { z } from "zod";

import { UserError } from "@/lib/action-result";
import { isValidISODate } from "@/lib/dates";
import { HABIT_ICONS, HABIT_TINTS } from "@/lib/habit-looks";
import {
  BIO_MAX,
  DESCRIPTION_MAX,
  JOURNAL_MAX,
  JOURNAL_TITLE_MAX,
  NAME_MAX,
  NOTE_MAX,
  PASSWORD_MAX,
  PASSWORD_MIN,
  USERNAME_MAX,
  USERNAME_MIN,
} from "@/lib/limits";
import { htmlToText, sanitizeNoteHtml } from "@/lib/sanitize";

export function parseInput<T extends z.ZodType>(
  schema: T,
  input: unknown,
): z.output<T> {
  const result = schema.safeParse(input);
  if (!result.success) throw new UserError(result.error.issues[0].message);
  return result.data;
}

const id = z.uuid("That doesn't look right.");

const habitName = z
  .string()
  .trim()
  .min(1, "Give the habit a name.")
  .max(NAME_MAX, `Keep the name under ${NAME_MAX} characters.`);

const habitDescription = z
  .string()
  .trim()
  .max(DESCRIPTION_MAX, `Keep the description under ${DESCRIPTION_MAX} characters.`)
  .nullish()
  .transform((value) => value || null);

// Notes are rich text (HTML). The length limit applies to the visible text,
// with a looser cap on the raw markup so it can't be abused.
const noteText = (emptyMessage: string, max = NOTE_MAX) =>
  z
    .string()
    .max(max * 4, `Keep entries under ${max} characters.`)
    .transform((html) => sanitizeNoteHtml(html))
    .refine((html) => htmlToText(html).length > 0, emptyMessage)
    .refine(
      (html) => htmlToText(html).length <= max,
      `Keep entries under ${max} characters.`,
    );

export const createHabitSchema = z.object({
  name: habitName,
  description: habitDescription,
  icon: z.enum(HABIT_ICONS, "Pick one of the icons."),
  tint: z.enum(HABIT_TINTS, "Pick one of the tints."),
});

export const updateHabitSchema = createHabitSchema.extend({ habitId: id });

export const deleteHabitSchema = z.object({ habitId: id });

export const addHabitNoteSchema = z.object({
  habitId: id,
  date: z
    .string()
    .refine(isValidISODate, "That isn't a real date."),
  note: noteText("Write something first."),
});

// A check-in is "done" and/or a note; the note is optional, so an empty editor
// becomes null rather than an error.
export const checkInSchema = z
  .object({
    habitId: id,
    done: z.boolean(),
    note: z
      .string()
      .max(NOTE_MAX * 4, `Keep entries under ${NOTE_MAX} characters.`)
      .transform((html) => sanitizeNoteHtml(html))
      .refine(
        (html) => htmlToText(html).length <= NOTE_MAX,
        `Keep entries under ${NOTE_MAX} characters.`,
      )
      .transform((html) => (htmlToText(html).length > 0 ? html : null)),
  })
  .refine((input) => input.done || input.note !== null, {
    message: "Tick it as done or write a note.",
  });

export const updateHabitNoteSchema = z.object({
  entryId: id,
  note: noteText("An entry can't be empty. Delete it instead?"),
});

const journalTitle = z
  .string()
  .trim()
  .min(1, "Give the entry a title.")
  .max(
    JOURNAL_TITLE_MAX,
    `Keep the title under ${JOURNAL_TITLE_MAX} characters.`,
  );

const journalContent = noteText("Write something first.", JOURNAL_MAX);

export const createJournalEntrySchema = z.object({
  title: journalTitle,
  content: journalContent,
});

export const updateJournalEntrySchema = z.object({
  entryId: id,
  title: journalTitle,
  content: journalContent,
});

export const deleteJournalEntrySchema = z.object({ entryId: id });

export const deleteHabitNoteSchema = z.object({ entryId: id });

const email = z.email("Enter a valid email address.").max(254);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password.").max(PASSWORD_MAX),
});

const personName = z
  .string()
  .trim()
  .min(1, "Tell us your name.")
  .max(NAME_MAX, `Keep your name under ${NAME_MAX} characters.`);

// The database checks the same pattern, see the profiles table.
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(USERNAME_MIN, `Use at least ${USERNAME_MIN} characters.`)
  .max(USERNAME_MAX, `Keep your username to ${USERNAME_MAX} characters.`)
  .regex(
    /^[a-z0-9_]+$/,
    "Usernames can only have letters, numbers and underscores.",
  );

export const updateProfileSchema = z.object({
  name: personName,
  username: usernameSchema,
  bio: z
    .string()
    .trim()
    .max(BIO_MAX, `Keep your bio under ${BIO_MAX} characters.`)
    .transform((value) => value || null),
});

export const signUpSchema = z.object({
  name: personName,
  email,
  password: z
    .string()
    .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`)
    .max(PASSWORD_MAX, `Use at most ${PASSWORD_MAX} characters.`),
});
