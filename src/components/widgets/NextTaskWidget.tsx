import { memo } from "react";
import { Timer } from "lucide-react";
import type { Task } from "@/store/appStore";

export const NextTaskWidget = memo(function NextTaskWidget({ tasks }: { tasks: Task[] }) {
  const nextTask = [...tasks]
    .filter((task) => !task.completed)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""))[0];

  return (
    <article className="glass-card p-4 rounded-2xl min-h-[150px]" aria-label="Next task widget">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground font-semibold">Next Task</p>
        <Timer className="h-4 w-4 text-primary" />
      </div>

      {nextTask ? (
        <>
          <p className="text-lg font-semibold leading-tight">{nextTask.title}</p>
          <p className="text-sm text-muted-foreground mt-2">{nextTask.time || "No scheduled time"}</p>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">No pending tasks. You are clear.</p>
      )}
    </article>
  );
});
