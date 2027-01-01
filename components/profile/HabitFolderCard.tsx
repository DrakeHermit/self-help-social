import Link from "next/link";

import { HabitBadge } from "@/components/profile/HabitBadge";
import { Card } from "@/components/ui/card";
import { type HabitIcon, type HabitTint } from "@/lib/habit-looks";

export type HabitFolder = {
  id: string;
  name: string;
  icon: HabitIcon;
  tint: HabitTint;
  entryCount: number;
  lastEntryLabel: string | null;
};

export type HabitFolderCardProps = {
  folder: HabitFolder;
};

export function HabitFolderCard({ folder }: HabitFolderCardProps) {
  return (
    <Link
      href={`/profile/${folder.id}`}
      className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card className="h-full rounded-2xl border-border/70 p-5 shadow-sm transition-colors group-hover:border-primary/40">
        <div className="flex items-start justify-between gap-3">
          <HabitBadge icon={folder.icon} tint={folder.tint} />
          <span className="font-mono text-[11px] text-muted-foreground">
            {folder.entryCount} {folder.entryCount === 1 ? "entry" : "entries"}
          </span>
        </div>

        <h3 className="mt-4 font-serif text-lg leading-tight text-foreground">
          {folder.name}
        </h3>
        <p className="mt-3 text-xs text-muted-foreground">
          {folder.lastEntryLabel ?? "nothing planted yet"}
        </p>
      </Card>
    </Link>
  );
}
