import ActivityHeatmapGrid from "@/components/ActivityHeatmapGrid";
import { Card } from "@/components/ui/card";
import { getDailyEntryCounts } from "@/lib/habits";
import { generateHeatmapGrid, getMonthLabels } from "@/lib/heatmap";
import { getTimeZone, getToday } from "@/lib/timezone";

type ActivityHeatmapProps = {
  userId: string;
};

const ActivityHeatmap = async ({ userId }: ActivityHeatmapProps) => {
  const [today, timeZone] = await Promise.all([getToday(), getTimeZone()]);
  const year = Number(today.slice(0, 4));
  const counts = await getDailyEntryCounts(userId, timeZone);
  const weeks = generateHeatmapGrid(year, counts);
  const monthLabels = getMonthLabels(weeks);

  return (
    <Card className="rounded-none border-x-0 border-border/70 bg-card py-4 px-2 shadow-sm lg:w-full lg:rounded-2xl lg:border-x lg:p-6">
      <div className="flex items-baseline justify-between gap-4 px-4 lg:px-0">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          showing up
        </p>
        <p className="font-mono text-sm lowercase leading-tight tracking-wide text-muted-foreground">
          jan {year} — dec {year}
        </p>
      </div>
      <h2 className="mt-1.5 px-4 font-serif text-xl tracking-tight text-foreground sm:text-2xl lg:px-0">
        a year of small things
      </h2>

      <div className="mt-5 lg:px-0">
        <ActivityHeatmapGrid
          weeks={weeks}
          monthLabels={monthLabels}
          today={today}
        />
      </div>
    </Card>
  );
};

export default ActivityHeatmap;
