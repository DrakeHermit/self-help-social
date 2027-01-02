import { pgTable, pgSchema, uuid, text, timestamp, date, boolean, pgPolicy, index, uniqueIndex, check } from 'drizzle-orm/pg-core';
import { anonRole, authenticatedRole } from "drizzle-orm/supabase";
import { sql } from "drizzle-orm";

// Relative, because drizzle-kit loads this file without the "@/" alias.
import { HABIT_ICONS, HABIT_TINTS } from "../habit-looks";

const authSchema = pgSchema('auth');

export const authUsers = authSchema.table('users', {
  id: uuid('id').primaryKey(),
});

export const profilesTable = pgTable('profiles', {
  id: uuid('id')
    .primaryKey()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  // New users get a random one (user_4f9a2c1b) until they choose their own.
  username: text('username')
    .notNull()
    // Spelled the way Postgres stores it, or every push would set it again.
    .default(sql`('user_'::text || substr(md5((random())::text), 1, 8))`),
  bio: text('bio'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
},
(table) => [
  uniqueIndex('profiles_username_idx').on(table.username),
  check('profiles_username_format', sql`${table.username} ~ '^[a-z0-9_]{3,20}$'`),
  // Profiles are public and RLS can't hide single columns, so never add private
  // details (like an email address) to this table.
  pgPolicy("anyone can view profiles", {
    for: "select",
    to: [anonRole, authenticatedRole],
    using: sql`true`,
  }),
  pgPolicy("users can insert their own profile", {
    for: "insert",
    to: authenticatedRole,
    withCheck: sql`auth.uid() = ${table.id}`,
  }),
  pgPolicy("users can update their own profile", {
    for: "update",
    to: authenticatedRole,
    using: sql`auth.uid() = ${table.id}`,
    withCheck: sql`auth.uid() = ${table.id}`,
  }),
])

export const habits = pgTable('habits', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => profilesTable.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  // Null for habits from before these were saved; lib/habits picks one then.
  icon: text('icon', { enum: HABIT_ICONS }),
  tint: text('tint', { enum: HABIT_TINTS }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(), 
},
(table) => [
  index('habits_user_id_idx').on(table.userId),
  pgPolicy("users can view their own habits", {
    for: "select",
    to: authenticatedRole,
    using: sql`auth.uid() = ${table.userId}`,
  }),
  pgPolicy("users can insert their own habits", {
    for: "insert",
    to: authenticatedRole,
    withCheck: sql`auth.uid() = ${table.userId}`,
  }),
  pgPolicy("users can update their own habits", {
    for: "update",
    to: authenticatedRole,
    using: sql`auth.uid() = ${table.userId}`,
    withCheck: sql`auth.uid() = ${table.userId}`,
  }),
  pgPolicy("users can delete their own habits", {
    for: "delete",
    to: authenticatedRole,
    using: sql`auth.uid() = ${table.userId}`,
  }),
])

export const habitEntries = pgTable('habit_entries', {
  id: uuid('id').primaryKey(),
  habitId: uuid('habit_id')
    .notNull()
    .references(() => habits.id, { onDelete: 'cascade' }),
  date: date('date').notNull(),
  completed: boolean('completed').notNull().default(false),
  note: text('note'),
  noteFormat: text('note_format', { enum: ['plain', 'html'] }).notNull().default('plain'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
},
(table) => [
  index('habit_entries_habit_id_date_idx').on(table.habitId, table.date),
  pgPolicy("users can view their own habit entries", {
    for: "select",
    to: authenticatedRole,
    using: sql`exists (select 1 from ${habits} where ${habits.id} = ${table.habitId} and ${habits.userId} = auth.uid())`,
  }),
  pgPolicy("users can insert their own habit entries", {
    for: "insert",
    to: authenticatedRole,
    withCheck: sql`exists (select 1 from ${habits} where ${habits.id} = ${table.habitId} and ${habits.userId} = auth.uid())`,
  }),
  pgPolicy("users can update their own habit entries", {
    for: "update",
    to: authenticatedRole,
    using: sql`exists (select 1 from ${habits} where ${habits.id} = ${table.habitId} and ${habits.userId} = auth.uid())`,
    withCheck: sql`exists (select 1 from ${habits} where ${habits.id} = ${table.habitId} and ${habits.userId} = auth.uid())`,
  }),
  pgPolicy("users can delete their own habit entries", {
    for: "delete",
    to: authenticatedRole,
    using: sql`exists (select 1 from ${habits} where ${habits.id} = ${table.habitId} and ${habits.userId} = auth.uid())`,
  }),
])

export const journalEntries = pgTable('journal_entries', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => profilesTable.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  // Sanitized HTML from the rich text editor.
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
},
(table) => [
  index('journal_entries_user_id_created_at_idx').on(table.userId, table.createdAt),
  pgPolicy("users can view their own journal entries", {
    for: "select",
    to: authenticatedRole,
    using: sql`auth.uid() = ${table.userId}`,
  }),
  pgPolicy("users can insert their own journal entries", {
    for: "insert",
    to: authenticatedRole,
    withCheck: sql`auth.uid() = ${table.userId}`,
  }),
  pgPolicy("users can update their own journal entries", {
    for: "update",
    to: authenticatedRole,
    using: sql`auth.uid() = ${table.userId}`,
    withCheck: sql`auth.uid() = ${table.userId}`,
  }),
  pgPolicy("users can delete their own journal entries", {
    for: "delete",
    to: authenticatedRole,
    using: sql`auth.uid() = ${table.userId}`,
  }),
])

export type InsertProfile = typeof profilesTable.$inferInsert;
export type SelectProfile = typeof profilesTable.$inferSelect;
export type InsertHabit = typeof habits.$inferInsert;
export type SelectHabit = typeof habits.$inferSelect;
export type InsertHabitEntry = typeof habitEntries.$inferInsert;
export type SelectHabitEntry = typeof habitEntries.$inferSelect;
export type InsertJournalEntry = typeof journalEntries.$inferInsert;
export type SelectJournalEntry = typeof journalEntries.$inferSelect;