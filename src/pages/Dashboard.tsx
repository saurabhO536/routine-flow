import { Suspense, lazy } from "react";
import { motion } from "framer-motion";
import { Flame, Trophy, CheckCircle2, Clock, TrendingUp, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { Button } from "@/components/ui/button";
import ActivityRings from "@/components/ActivityRings";

const WidgetBoard = lazy(() => import("@/components/widgets/WidgetBoard"));

const item = {
  hidden: { opacity: 0, y: 16, filter: "blur(3px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.35 } },
};

export default function Dashboard() {
  const {
    tasks,
    routines,
    exercises,
    profile,
    badges,
    aiSuggestions,
    aiLoading,
    fetchAiSuggestions,
    loading,
  } = useAppStore();

  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.filter((task) => !task.completed).length;
  const completedRoutines = routines.filter((routine) => routine.isCompleted).length;
  const completedExercises = exercises.filter((exercise) => exercise.completed).length;

  const taskPercent = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const routinePercent = routines.length ? Math.round((completedRoutines / routines.length) * 100) : 0;
  const exercisePercent = exercises.length ? Math.round((completedExercises / exercises.length) * 100) : 0;

  const upcoming = tasks
    .filter((task) => !task.completed)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""))
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="page-container space-y-4">
      <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Hey, {profile?.displayName || profile?.name || "Athlete"}</h2>
          <p className="text-sm text-muted-foreground mt-1">{profile?.xpPoints ?? 0} XP earned. Keep momentum today.</p>
        </div>
      </motion.div>

      <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-3">
        <motion.div whileHover={{ y: -2 }} className="glass-card-glow-pink p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground">Current Streak</p>
              <p className="text-4xl font-bold tracking-tight text-gradient-pink mono-numbers mt-1">{profile?.streakCount ?? 0} Days</p>
              <div className="flex items-center gap-1 mt-2">
                <Trophy className="h-3.5 w-3.5 text-accent-cyan" />
                <span className="text-xs text-muted-foreground">Longest: {profile?.longestStreak ?? 0} Days</span>
              </div>
            </div>
            <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center animate-pulse-glow">
              <Flame className="h-8 w-8 text-accent" />
            </div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }}>
          <ActivityRings move={taskPercent} exercise={exercisePercent} stand={routinePercent} />
        </motion.div>
      </motion.div>

      {badges.length > 0 && (
        <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {badges.map((badge) => (
            <div key={badge.badgeName} className="glass-card px-3 py-2 flex items-center gap-1.5 shrink-0">
              <span className="text-xs font-medium whitespace-nowrap">{badge.badgeName}</span>
            </div>
          ))}
        </motion.div>
      )}

      <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
        <Suspense fallback={<div className="glass-card p-4 text-sm text-muted-foreground">Loading widgets...</div>}>
          <WidgetBoard />
        </Suspense>
      </motion.div>

      <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <motion.div whileHover={{ y: -2 }} className="glass-card-glow-blue p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-accent-cyan" />
            <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground">Done</span>
          </div>
          <p className="text-3xl font-bold mono-numbers mt-2">{completedTasks}</p>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} className="glass-card p-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground">Pending</span>
          </div>
          <p className="text-3xl font-bold mono-numbers mt-2">{pendingTasks}</p>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} className="glass-card p-4">
          <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground">Routine</span>
          <p className="text-3xl font-bold mono-numbers mt-2">{completedRoutines}</p>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} className="glass-card p-4">
          <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground">Exercise</span>
          <p className="text-3xl font-bold mono-numbers mt-2">{completedExercises}</p>
        </motion.div>
      </motion.div>

      <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} whileHover={{ y: -2 }} className="glass-card-glow-cyan p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent-cyan" />
            <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground">AI Insights</span>
          </div>
          <Button variant="ghost" size="sm" onClick={fetchAiSuggestions} disabled={aiLoading} className="text-xs tap-target">
            {aiLoading ? "Thinking..." : "Generate"}
          </Button>
        </div>
        {aiSuggestions.length > 0 ? (
          <div className="space-y-2">
            {aiSuggestions.map((suggestion, index) => (
              <p key={index} className="text-sm text-muted-foreground leading-relaxed">{suggestion}</p>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Generate personalized productivity tips for this day.</p>
        )}
      </motion.div>

      <motion.div variants={item} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} whileHover={{ y: -2 }} className="glass-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="h-4 w-4 text-primary" />
          <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-muted-foreground">Upcoming Tasks</span>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground">No upcoming tasks. You are clear.</p>
        ) : (
          <div className="space-y-2">
            {upcoming.map((task) => (
              <div key={task.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                <span className="text-[15px]">{task.title}</span>
                <span className="text-xs text-muted-foreground mono-numbers">{task.time || "Anytime"}</span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
