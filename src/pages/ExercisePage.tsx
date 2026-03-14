import { motion } from "framer-motion";
import { Check, Flame } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { ProgressRing } from "@/components/ProgressRing";

const item = {
  hidden: { opacity: 0, y: 12, filter: "blur(3px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.3 } },
};

export default function ExercisePage() {
  const { exercises, toggleExercise } = useAppStore();
  const completed = exercises.filter((e) => e.completed).length;
  const percent = Math.round((completed / (exercises.length || 1)) * 100);

  return (
    <div className="page-narrow space-y-4">
      <h2 className="text-2xl font-bold tracking-tight">Exercise</h2>

      {/* Stats */}
      <div className="glass-card-glow-cyan p-5 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground">Today's Progress</p>
          <p className="text-3xl font-bold mono-numbers mt-1">{completed}/{exercises.length}</p>
          <div className="flex items-center gap-1 mt-1">
            <Flame className="h-3.5 w-3.5 text-accent" />
            <span className="text-xs text-muted-foreground">Streak: 4 days</span>
          </div>
        </div>
        <ProgressRing progress={percent} color="hsl(180, 100%, 50%)" size={72} strokeWidth={5} />
      </div>

      {/* Exercise list */}
      <div className="space-y-2">
        {exercises.map((ex) => (
          <motion.div
            key={ex.id}
            variants={item}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.18 }}
            className={`flex items-center h-16 px-4 gap-3 neon-border rounded-xl transition-all duration-200 ${
              ex.completed ? "opacity-40" : ""
            }`}
          >
            <button
              onClick={() => toggleExercise(ex.id)}
              aria-label={`Toggle ${ex.name}`}
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                ex.completed
                  ? "border-accent-cyan bg-accent-cyan/20"
                  : "border-muted-foreground/30 hover:border-primary"
              }`}
            >
              {ex.completed && <Check className="h-3 w-3 text-accent-cyan" />}
            </button>
            <div className="flex-1">
              <span className={`text-[15px] ${ex.completed ? "line-through" : ""}`}>{ex.name}</span>
              <div className="flex gap-3 text-xs text-muted-foreground">
                <span>{ex.sets} sets</span>
                <span>{ex.reps} reps</span>
                <span>{ex.duration}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
