"use client";

import { useState } from "react";
import { Plus, X, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HabitForm, type HabitFormValues } from "./HabitForm";

export type NewHabitFolderProps = {
  // Resolves to an error message to show, or null once the habit is saved.
  onCreate: (values: HabitFormValues) => Promise<string | null>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function NewHabitFolder({
  onCreate,
  open,
  onOpenChange,
}: NewHabitFolderProps) {
  const [descriptionOpen, setDescriptionOpen] = useState(false);

  function close() {
    setDescriptionOpen(false);
    onOpenChange(false);
  }

  async function handleSubmit(values: HabitFormValues) {
    const message = await onCreate(values);
    if (!message) close();
    return message;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        className="flex h-full min-h-[10rem] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card/40 p-5 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Plus strokeWidth={2} aria-hidden />
        <span className="text-sm lowercase">add a habit</span>
      </button>
    );
  }

  return (
    <div className="flex h-full flex-col gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="font-serif text-lg text-foreground">Create a new <span className="block font-bold text-primary">habit folder</span></p>
        <button
          type="button"
          onClick={close}
          aria-label="cancel"
          className="rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="flex flex-col items-start gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setDescriptionOpen((prev) => !prev)}
          aria-label="what is a habit folder?"
          aria-expanded={descriptionOpen}
          aria-controls="folder-description"
          className={cn(
            "rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            descriptionOpen && "ring-2 ring-foreground/50",
          )}
        >
          <Info className="h-4 w-4" aria-hidden />
        </Button>
        {descriptionOpen && (
          <p
            id="folder-description"
            className="text-xs italic text-muted-foreground"
          >
            A habit folder is a collection of habits that are related to a
            specific topic or goal. You can also add an entry to the folder to
            track your progress.
          </p>
        )}
      </div>

      <HabitForm
        submitLabel="plant it"
        pendingLabel="planting…"
        onSubmit={handleSubmit}
        onCancel={close}
      />
    </div>
  );
}
