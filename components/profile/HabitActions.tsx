"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";

import { deleteHabit, updateHabit } from "@/actions/habits";
import { HabitForm, type HabitFormValues } from "@/components/profile/HabitForm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export type HabitActionsProps = {
  habitId: string;
  habit: HabitFormValues;
  // How many entries are deleted along with the habit.
  entryCount: number;
};

// The edit and delete buttons on a habit's page.
export function HabitActions({
  habitId,
  habit,
  entryCount,
}: HabitActionsProps) {
  return (
    <div className="flex shrink-0 items-center">
      <EditHabit habitId={habitId} habit={habit} />
      <DeleteHabit habitId={habitId} name={habit.name} entryCount={entryCount} />
    </div>
  );
}

function EditHabit({
  habitId,
  habit,
}: Pick<HabitActionsProps, "habitId" | "habit">) {
  const [open, setOpen] = useState(false);

  async function save(values: HabitFormValues): Promise<string | null> {
    try {
      const result = await updateHabit(habitId, values);
      if (!result.ok) return result.error;
    } catch {
      return "That didn't save. Try again?";
    }
    setOpen(false);
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Edit habit"
          className="rounded-full text-muted-foreground hover:text-foreground"
        >
          <Pencil aria-hidden />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit habit</DialogTitle>
          <DialogDescription>
            Your entries and streaks stay as they are.
          </DialogDescription>
        </DialogHeader>
        <HabitForm
          initial={habit}
          submitLabel="save"
          pendingLabel="saving…"
          onSubmit={save}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function DeleteHabit({
  habitId,
  name,
  entryCount,
}: {
  habitId: string;
  name: string;
  entryCount: number;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function remove() {
    setError(null);
    startTransition(async () => {
      try {
        // On success the action redirects to the profile.
        const result = await deleteHabit(habitId);
        if (!result.ok) setError(result.error);
      } catch (cause) {
        // The redirect arrives as an exception that Next.js has to handle.
        unstable_rethrow(cause);
        setError("That didn't delete. Try again?");
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Delete habit"
          className="rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 aria-hidden />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {name}?</DialogTitle>
          <DialogDescription>
            {entryCount > 0
              ? `This also deletes its ${entryCount} ${entryCount === 1 ? "entry" : "entries"}, notes included. `
              : ""}
            This can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <DialogFooter>
          <Button
            variant="outline"
            disabled={isPending}
            onClick={() => setOpen(false)}
            className="rounded-full lowercase"
          >
            keep it
          </Button>
          <Button
            variant="destructive"
            disabled={isPending}
            onClick={remove}
            className="rounded-full lowercase"
          >
            {isPending ? "deleting…" : "delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
