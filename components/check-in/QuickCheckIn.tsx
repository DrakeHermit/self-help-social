"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { Check, Loader2 } from "lucide-react";

import { checkIn, loadCheckInOptions } from "@/actions/check-in";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { type CheckInOption } from "@/lib/check-in";
import { cn } from "@/lib/utils";

type Loaded =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; options: CheckInOption[] };

export type QuickCheckInProps = {
  // The element that opens the dialog; rendered as-is via `asChild`.
  children: ReactNode;
};

export function QuickCheckIn({ children }: QuickCheckInProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });
  const [habitId, setHabitId] = useState<string | null>(null);
  const [done, setDone] = useState(true);
  const [note, setNote] = useState("");
  const [editorKey, setEditorKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [savedHabit, setSavedHabit] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const options = loaded.status === "ready" ? loaded.options : [];
  const selected = options.find((option) => option.id === habitId) ?? null;
  const alreadyDone = selected?.doneToday ?? false;
  const hasNote = note.trim().length > 0;
  const canSave =
    !!selected && !isPending && (alreadyDone ? hasNote : done || hasNote);

  const reset = (preselect: CheckInOption[] = []) => {
    setNote("");
    setEditorKey((key) => key + 1);
    setError(null);
    setSavedHabit(null);
    const first = preselect.length === 1 ? preselect[0] : null;
    setHabitId(first?.id ?? null);
    setDone(true);
  };

  const load = async () => {
    setLoaded({ status: "loading" });
    const result = await loadCheckInOptions();
    if (!result.ok) {
      setLoaded({ status: "error", message: result.error });
      return;
    }
    setLoaded({ status: "ready", options: result.data });
    reset(result.data);
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    // Habits are fetched fresh each time, so "done today" is never stale.
    if (next) void load();
  };

  const handleSelect = (option: CheckInOption) => {
    setHabitId(option.id);
    setDone(true);
    setError(null);
  };

  const handleSave = () => {
    if (!selected) return;
    setError(null);
    startTransition(async () => {
      const result = await checkIn(selected.id, alreadyDone || done, note);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (loaded.status === "ready") {
        setLoaded({
          status: "ready",
          options: loaded.options.map((option) =>
            option.id === selected.id && (alreadyDone || done)
              ? { ...option, doneToday: true }
              : option,
          ),
        });
      }
      setSavedHabit(selected.name);
      router.refresh();
    });
  };

  const checkInAnother = () => {
    setNote("");
    setEditorKey((key) => key + 1);
    setHabitId(null);
    setDone(true);
    setError(null);
    setSavedHabit(null);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        {savedHabit ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 py-8 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Check className="h-6 w-6" aria-hidden="true" />
            </span>
            <DialogTitle>Logged</DialogTitle>
            <DialogDescription>
              {savedHabit} is on today&apos;s page.
            </DialogDescription>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {options.length > 1 ? (
                <Button variant="outline" onClick={checkInAnother}>
                  check in another
                </Button>
              ) : null}
              <DialogClose asChild>
                <Button>done</Button>
              </DialogClose>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Quick check-in</DialogTitle>
              <DialogDescription>
                Pick a habit, tick it off, and leave a note if you like.
              </DialogDescription>
            </DialogHeader>

            {loaded.status === "loading" ? (
              <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                loading your habits…
              </p>
            ) : loaded.status === "error" ? (
              <div className="py-4">
                <p className="text-sm text-destructive">{loaded.message}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => void load()}
                >
                  try again
                </Button>
              </div>
            ) : options.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">
                You don&apos;t have any habits yet.{" "}
                <Link
                  href="/profile"
                  className="text-primary underline underline-offset-4"
                  onClick={() => setOpen(false)}
                >
                  Start one on your profile
                </Link>
                .
              </p>
            ) : (
              <form
                className="flex flex-1 flex-col gap-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (canSave) handleSave();
                }}
              >
                <div
                  role="radiogroup"
                  aria-label="Habit"
                  className="flex flex-col gap-2"
                >
                  {options.map((option) => {
                    const active = option.id === habitId;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={isPending}
                        onClick={() => handleSelect(option)}
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "border-primary bg-primary/10"
                            : "hover:bg-muted",
                        )}
                      >
                        <span className="font-medium">{option.name}</span>
                        {option.doneToday ? (
                          <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            done today
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {selected ? (
                  <>
                    <label className="flex items-center gap-3 text-sm font-medium">
                      <Checkbox
                        checked={alreadyDone || done}
                        disabled={alreadyDone || isPending}
                        onCheckedChange={(value) => setDone(value === true)}
                        className="h-5 w-5"
                      />
                      {alreadyDone
                        ? "Already done today — add a note if you like"
                        : "I did it today"}
                    </label>

                    <RichTextEditor
                      key={editorKey}
                      value={note}
                      onChange={setNote}
                      disabled={isPending}
                      placeholder="a note, if you want to leave one."
                      aria-label="Note"
                      contentClassName="min-h-[7rem]"
                    />
                  </>
                ) : null}

                {error ? (
                  <p className="text-sm text-destructive">{error}</p>
                ) : null}

                <DialogFooter className="mt-auto pt-2">
                  <DialogClose asChild>
                    <Button type="button" variant="ghost" disabled={isPending}>
                      cancel
                    </Button>
                  </DialogClose>
                  <Button type="submit" disabled={!canSave}>
                    {isPending ? "saving…" : "check in"}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
