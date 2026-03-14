import { memo } from "react";
import { Dumbbell } from "lucide-react";
import type { Exercise } from "@/store/appStore";

export const ExerciseWidget = memo(function ExerciseWidget({ exercises }: { exercises: Exercise[] }) {
  const completed = exercises.filter((exercise) => exercise.completed).length;
  const total = exercises.length;

  return (
    <article className="glass-card p-4 rounded-2xl min-h-[150px]" aria-label="Exercise widget">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground font-semibold">Exercise</p>
        <Dumbbell className="h-4 w-4 text-accent-cyan" />
      </div>
      <p className="text-3xl font-bold mono-numbers text-gradient-cyan">{completed}/{total || 0}</p>
      <p className="text-xs text-muted-foreground mt-2">Sessions completed today</p>
    </article>
  );
});
