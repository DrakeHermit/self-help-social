"use client";

import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  HABIT_ICONS,
  HABIT_TINTS,
  iconForName,
  type HabitIcon,
  type HabitTint,
} from "@/lib/habit-looks";
import { DESCRIPTION_MAX, NAME_MAX } from "@/lib/limits";
import { cn } from "@/lib/utils";

export type HabitFormValues = {
  name: string;
  description: string | null;
  icon: HabitIcon;
  tint: HabitTint;
};

export type HabitFormProps = {
  // Leave out for a new habit.
  initial?: HabitFormValues;
  submitLabel: string;
  pendingLabel: string;
  // Resolves to an error message to show, or null once the habit is saved.
  onSubmit: (values: HabitFormValues) => Promise<string | null>;
  onCancel: () => void;
};

const TINT_DOTS: Record<HabitTint, string> = {
  terracotta: "bg-primary",
  sage: "bg-highlight",
  sand: "bg-[#c6b49e]",
  clay: "bg-[#a85c33]",
};

const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function HabitForm({
  initial,
  submitLabel,
  pendingLabel,
  onSubmit,
  onCancel,
}: HabitFormProps) {
  const id = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  // Until an icon is picked, one is suggested from the name.
  const [pickedIcon, setPickedIcon] = useState(initial?.icon ?? null);
  const icon = pickedIcon ?? iconForName(name);
  const [tint, setTint] = useState(initial?.tint ?? HABIT_TINTS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || submitting) return;
    setError(null);
    setSubmitting(true);
    const message = await onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      icon,
      tint,
    });
    setSubmitting(false);
    setError(message);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-name`} className="lowercase text-foreground">
          name
        </Label>
        <Input
          id={`${id}-name`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={NAME_MAX}
          placeholder="e.g. reading"
          required
          autoFocus
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${id}-goal`} className="lowercase text-foreground">
          goal
        </Label>
        <Textarea
          id={`${id}-goal`}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={DESCRIPTION_MAX}
          placeholder="e.g. I want to read 10 books this year"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${id}-icon`} className="lowercase text-foreground">
          icon
        </Label>
        <select
          id={`${id}-icon`}
          value={icon}
          onChange={(event) => setPickedIcon(event.target.value as HabitIcon)}
          className={selectClass}
        >
          {HABIT_ICONS.map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <span className="text-sm font-medium lowercase text-foreground">
          tint
        </span>
        <div role="radiogroup" aria-label="tint" className="flex gap-2">
          {HABIT_TINTS.map((key) => {
            const selected = tint === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={key}
                onClick={() => setTint(key)}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full ring-offset-2 ring-offset-card transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected && "ring-2 ring-foreground/50",
                )}
              >
                <span className={cn("h-5 w-5 rounded-full", TINT_DOTS[key])} />
              </button>
            );
          })}
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="mt-auto flex gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          disabled={submitting}
          onClick={onCancel}
          className="flex-1 rounded-full lowercase"
        >
          cancel
        </Button>
        <Button
          type="submit"
          disabled={submitting || !name.trim()}
          className="flex-1 rounded-full lowercase"
        >
          {submitting ? pendingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
