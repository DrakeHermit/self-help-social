// The icons and tints a habit can have. Plain constants, safe to import from
// client components.
export const HABIT_ICONS = [
  "book",
  "water",
  "walk",
  "heart",
  "sleep",
  "write",
  "grow",
] as const;
export const HABIT_TINTS = ["terracotta", "sage", "sand", "clay"] as const;

export type HabitIcon = (typeof HABIT_ICONS)[number];
export type HabitTint = (typeof HABIT_TINTS)[number];

const ICON_KEYWORDS: [RegExp, HabitIcon][] = [
  [/read|book|page/, "book"],
  [/water|drink|hydrat/, "water"],
  [/walk|run|step|move|gym/, "walk"],
  [/sleep|bed|lights|rest/, "sleep"],
  [/journal|write|note/, "write"],
  [/meditat|breath|calm|gratitude/, "heart"],
];

// Suggests an icon from the habit's name, until the user picks one.
export function iconForName(name: string): HabitIcon {
  const lower = name.toLowerCase();
  for (const [pattern, icon] of ICON_KEYWORDS) {
    if (pattern.test(lower)) return icon;
  }
  return "grow";
}

// A stable tint for habits that were created before tints were saved.
export function tintForId(id: string): HabitTint {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return HABIT_TINTS[hash % HABIT_TINTS.length];
}
