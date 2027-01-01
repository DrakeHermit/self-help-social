import {
  BookOpen,
  Droplet,
  Footprints,
  Heart,
  Moon,
  PenLine,
  Sprout,
  type LucideIcon,
} from "lucide-react";

import { type HabitIcon, type HabitTint } from "@/lib/habit-looks";
import { cn } from "@/lib/utils";

const ICONS: Record<HabitIcon, LucideIcon> = {
  book: BookOpen,
  water: Droplet,
  walk: Footprints,
  heart: Heart,
  sleep: Moon,
  write: PenLine,
  grow: Sprout,
};

const TINTS: Record<HabitTint, string> = {
  terracotta: "bg-primary/15 text-primary",
  sage: "bg-highlight/15 text-highlight",
  sand: "bg-secondary text-foreground",
  clay: "bg-[#e3b48d]/40 text-[#8a4424]",
};

export type HabitBadgeProps = {
  icon: HabitIcon;
  tint: HabitTint;
};

export function HabitBadge({ icon, tint }: HabitBadgeProps) {
  const Icon = ICONS[icon] ?? ICONS.grow;

  return (
    <span
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
        TINTS[tint] ?? TINTS.terracotta,
      )}
    >
      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
    </span>
  );
}
