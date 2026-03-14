import { memo } from "react";
import { Activity } from "lucide-react";
import { ProgressRing } from "@/components/ProgressRing";
import type { Exercise, Routine, Task } from "@/store/appStore";

interface Props {
  tasks: Task[];
  routines: Routine[];
  exercises: Exercise[];
}

function DailyProgressWidgetBase({ tasks, routines, exercises }: Props) {
  const taskPercent = tasks.length ? Math.round((tasks.filter((t) => t.completed).length / tasks.length) * 100) : 0;
  const routinePercent = routines.length ? Math.round((routines.filter((r) => r.isCompleted).length / routines.length) * 100) : 0;
  const exercisePercent = exercises.length
    ? Math.round((exercises.filter((e) => e.completed).length / exercises.length) * 100)
    : 0;

  const total = Math.round((taskPercent + routinePercent + exercisePercent) / 3);

  return (
    <article className="glass-card p-4 rounded-2xl min-h-[150px]" aria-label="Daily progress widget">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground font-semibold">Daily Progress</p>
        <Activity className="h-4 w-4 text-primary" />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-3xl font-bold mono-numbers">{total}%</p>
          <p className="text-xs text-muted-foreground mt-1">Move, tasks and routine score</p>
        </div>
        <ProgressRing progress={total} color="hsl(188, 92%, 43%)" size={64} strokeWidth={5} />
      </div>
    </article>
  );
}

export const DailyProgressWidget = memo(DailyProgressWidgetBase);
