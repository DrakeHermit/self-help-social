import Link from "next/link";
import { Check, Circle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listCheckInOptions } from "@/lib/check-in";
import { getHabitStats } from "@/lib/habits";
import { getTimeZone, getToday } from "@/lib/timezone";
import { getCurrentUser } from "@/lib/user";
import { cn } from "@/lib/utils";

const cardClass = "rounded-2xl border-border/70 p-4 shadow-sm";
const eyebrowClass =
  "font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground";

function days(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"}`;
}

export async function HomeAside() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Card className={cardClass}>
        <h2 className="font-serif text-lg tracking-tight text-foreground">
          self help, together
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          keep track of your own habits and share how it&apos;s going.
        </p>
        <Button asChild className="mt-4 w-full rounded-full lowercase">
          <Link href="/auth/sign-up">sign up</Link>
        </Button>
      </Card>
    );
  }

  const [today, timeZone] = await Promise.all([getToday(), getTimeZone()]);
  const [habits, stats] = await Promise.all([
    listCheckInOptions(user.id, today),
    getHabitStats(user.id, today, timeZone),
  ]);
  const doneCount = habits.filter((habit) => habit.doneToday).length;

  return (
    <div className="space-y-3">
      <Card className={cardClass}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className={eyebrowClass}>today</h2>
          {habits.length > 0 ? (
            <span className="font-mono text-xs text-muted-foreground">
              {doneCount} of {habits.length} done
            </span>
          ) : null}
        </div>

        {habits.length > 0 ? (
          <ul className="-mx-2 mt-2">
            {habits.map((habit) => (
              <li key={habit.id}>
                <Link
                  href={`/profile/${habit.id}`}
                  className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  {habit.doneToday ? (
                    <Check
                      className="size-4 shrink-0 text-primary"
                      aria-hidden
                    />
                  ) : (
                    <Circle
                      className="size-4 shrink-0 text-muted-foreground/50"
                      aria-hidden
                    />
                  )}
                  <span
                    className={cn(
                      "truncate",
                      habit.doneToday
                        ? "text-muted-foreground"
                        : "text-foreground",
                    )}
                  >
                    {habit.name}
                  </span>
                  <span className="sr-only">
                    {habit.doneToday ? "(done today)" : "(not done yet)"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            no habits yet.{" "}
            <Link
              href="/profile"
              className="text-primary underline underline-offset-4"
            >
              start one on your profile
            </Link>
          </p>
        )}
      </Card>

      <Card className={cardClass}>
        <h2 className={eyebrowClass}>current streak</h2>
        <p className="mt-1.5 font-serif text-2xl tracking-tight text-foreground">
          {days(stats.currentStreak)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          longest so far: {days(stats.longestStreak)}
        </p>
      </Card>
    </div>
  );
}

export function HomeAsideSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      <div className="h-40 w-full animate-pulse rounded-2xl bg-muted" />
      <div className="h-28 w-full animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}
